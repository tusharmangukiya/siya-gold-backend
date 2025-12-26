const Razorpay = require('razorpay');
const crypto = require('crypto');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'test_key_id',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_key_secret'
});

// Generate unique order number
const generateOrderNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `ORD-${timestamp}-${random}`;
};

// User: Create order and initiate payment
exports.checkout = async (req, res) => {
  try {
    const userId = req.user.id;
    const { shipping_address, billing_address } = req.body;

    // Validation
    if (!shipping_address || !shipping_address.name || !shipping_address.address || !shipping_address.city || !shipping_address.state || !shipping_address.pincode || !shipping_address.phone) {
      return res.status(400).json({
        success: false,
        message: 'Shipping address with all fields (name, address, city, state, pincode, phone) is required.'
      });
    }

    // Get user's cart items
    const cartItems = await Cart.findAll({
      where: { user_id: userId },
      include: [{
        model: Product,
        as: 'product'
      }]
    });

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty. Please add items to cart before checkout.'
      });
    }

    // Validate stock and calculate total
    let totalAmount = 0;
    const orderItemsData = [];

    for (const cartItem of cartItems) {
      const product = cartItem.product;
      
      // Check if product still exists
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product with ID ${cartItem.product_id} no longer exists.`
        });
      }

      // Check stock availability
      if (product.quantity < cartItem.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product "${product.name}". Only ${product.quantity} items available.`
        });
      }

      const itemTotal = parseFloat(product.price) * cartItem.quantity;
      totalAmount += itemTotal;

      orderItemsData.push({
        product_id: product.id,
        quantity: cartItem.quantity,
        price: parseFloat(product.price),
        total: itemTotal
      });
    }

    // Create order
    const orderNumber = generateOrderNumber();
    const order = await Order.create({
      user_id: userId,
      order_number: orderNumber,
      total_amount: parseFloat(totalAmount.toFixed(2)),
      status: 'pending',
      payment_status: 'pending',
      shipping_address: shipping_address,
      billing_address: billing_address || shipping_address
    });

    // Create order items
    for (const itemData of orderItemsData) {
      await OrderItem.create({
        order_id: order.id,
        product_id: itemData.product_id,
        quantity: itemData.quantity,
        price: itemData.price,
        total: itemData.total
      });
    }

    // Create Razorpay order
    try {
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100), // Convert to paise (INR)
        currency: 'INR',
        receipt: orderNumber,
        notes: {
          order_id: order.id.toString(),
          user_id: userId.toString()
        }
      });

      // Update order with Razorpay order ID
      order.razorpay_order_id = razorpayOrder.id;
      await order.save();

      res.status(201).json({
        success: true,
        message: 'Order created successfully. Please proceed with payment.',
        data: {
          order: {
            id: order.id,
            order_number: order.order_number,
            total_amount: order.total_amount,
            status: order.status,
            payment_status: order.payment_status
          },
          razorpay_order_id: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          key: process.env.RAZORPAY_KEY_ID
        }
      });
    } catch (razorpayError) {
      console.error('Razorpay Error:', razorpayError);
      
      // Update order status to failed
      order.status = 'cancelled';
      order.payment_status = 'failed';
      await order.save();

      return res.status(500).json({
        success: false,
        message: 'Failed to create payment order. Please try again.',
        error: razorpayError.message
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error during checkout.',
      error: error.message
    });
  }
};

// User: Verify payment and update order
exports.verifyPayment = async (req, res) => {
  try {
    const { order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Validation
    if (!order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, payment ID, and signature are required.'
      });
    }

    // Find order
    const order = await Order.findOne({
      where: {
        id: parseInt(order_id),
        user_id: req.user.id
      },
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{
          model: Product,
          as: 'product'
        }]
      }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    // Verify payment signature
    const text = order.razorpay_order_id + '|' + razorpay_payment_id;
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(text)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      // Payment verification failed
      order.payment_status = 'failed';
      order.status = 'cancelled';
      await order.save();

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed. Invalid signature.'
      });
    }

    // Payment verified successfully
    order.razorpay_payment_id = razorpay_payment_id;
    order.razorpay_signature = razorpay_signature;
    order.payment_status = 'paid';
    order.status = 'confirmed';
    order.payment_method = 'razorpay';
    await order.save();

    // Update product quantities (reduce stock)
    for (const item of order.items) {
      const product = item.product;
      product.quantity -= item.quantity;
      await product.save();
    }

    // Clear user's cart
    await Cart.destroy({
      where: { user_id: req.user.id }
    });

    // Fetch complete order details
    const completeOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{
            model: Product,
            as: 'product',
            include: [{
              model: Category,
              as: 'category',
              attributes: ['id', 'name']
            }],
            attributes: ['id', 'name', 'description', 'images', 'price']
          }]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully. Order confirmed.',
      data: {
        order: completeOrder
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying payment.',
      error: error.message
    });
  }
};

// User: Get all orders
exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const where = { user_id: userId };
    if (status) {
      where.status = status;
    }

    const { count, rows: orders } = await Order.findAndCountAll({
      where,
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{
          model: Product,
          as: 'product',
          include: [{
            model: Category,
            as: 'category',
            attributes: ['id', 'name']
          }],
          attributes: ['id', 'name', 'images', 'price']
        }]
      }],
      order: [['createdAt', 'DESC']],
      limit: limitNum,
      offset: offset
    });

    res.status(200).json({
      success: true,
      message: 'Orders retrieved successfully.',
      data: {
        orders,
        pagination: {
          current_page: pageNum,
          per_page: limitNum,
          total: count,
          total_pages: Math.ceil(count / limitNum)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders.',
      error: error.message
    });
  }
};

// User: Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({
      where: {
        id: parseInt(id),
        user_id: userId
      },
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{
            model: Product,
            as: 'product',
            include: [{
              model: Category,
              as: 'category',
              attributes: ['id', 'name']
            }],
            attributes: ['id', 'name', 'description', 'images', 'price']
          }]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order retrieved successfully.',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order.',
      error: error.message
    });
  }
};

// User: Cancel order
exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.findOne({
      where: {
        id: parseInt(id),
        user_id: userId
      },
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{
          model: Product,
          as: 'product'
        }]
      }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    // Check if order can be cancelled
    if (order.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Order is already cancelled.'
      });
    }

    if (order.status === 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a delivered order.'
      });
    }

    if (order.status === 'shipped') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a shipped order. Please contact support.'
      });
    }

    // Store original status before updating
    const wasPaid = order.payment_status === 'paid';
    const wasConfirmed = order.status === 'confirmed' || order.status === 'processing';

    // Cancel order
    order.status = 'cancelled';
    
    // If payment was made, mark for refund
    if (wasPaid) {
      order.payment_status = 'refunded';
      // Note: Actual refund should be processed via Razorpay API
      // This is just marking the status
    }

    await order.save();

    // Restore product quantities if order was confirmed/paid
    if (wasConfirmed || wasPaid) {
      for (const item of order.items) {
        const product = item.product;
        product.quantity += item.quantity;
        await product.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully.',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling order.',
      error: error.message
    });
  }
};

// Admin: Get all orders
exports.getAllOrders = async (req, res) => {
  try {
    const {
      status,
      payment_status,
      user_id,
      page = 1,
      limit = 10,
      sort_by = 'createdAt',
      order = 'DESC'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const where = {};
    if (status) {
      where.status = status;
    }
    if (payment_status) {
      where.payment_status = payment_status;
    }
    if (user_id) {
      where.user_id = parseInt(user_id);
    }

    const { count, rows: orders } = await Order.findAndCountAll({
      where,
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{
            model: Product,
            as: 'product',
            include: [{
              model: Category,
              as: 'category',
              attributes: ['id', 'name']
            }],
            attributes: ['id', 'name', 'images', 'price']
          }]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [[sort_by, order.toUpperCase()]],
      limit: limitNum,
      offset: offset
    });

    res.status(200).json({
      success: true,
      message: 'Orders retrieved successfully.',
      data: {
        orders,
        pagination: {
          current_page: pageNum,
          per_page: limitNum,
          total: count,
          total_pages: Math.ceil(count / limitNum)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders.',
      error: error.message
    });
  }
};

// Admin: Get order by ID
exports.getOrderByIdAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(parseInt(id), {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{
            model: Product,
            as: 'product',
            include: [{
              model: Category,
              as: 'category',
              attributes: ['id', 'name']
            }],
            attributes: ['id', 'name', 'description', 'images', 'price']
          }]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order retrieved successfully.',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order.',
      error: error.message
    });
  }
};

// Admin: Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validation
    const validStatuses = ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}.`
      });
    }

    const order = await Order.findByPk(parseInt(id), {
      include: [{
        model: OrderItem,
        as: 'items',
        include: [{
          model: Product,
          as: 'product'
        }]
      }]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    const previousStatus = order.status;

    // Update status
    order.status = status;
    await order.save();

    // If order is cancelled and was previously confirmed/paid, restore stock
    if (status === 'cancelled' && (previousStatus === 'confirmed' || previousStatus === 'processing' || order.payment_status === 'paid')) {
      for (const item of order.items) {
        const product = item.product;
        product.quantity += item.quantity;
        await product.save();
      }

      // If payment was made, mark for refund
      if (order.payment_status === 'paid') {
        order.payment_status = 'refunded';
        await order.save();
        // Note: Actual refund should be processed via Razorpay API
      }
    }

    // Fetch updated order
    const updatedOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{
            model: Product,
            as: 'product',
            include: [{
              model: Category,
              as: 'category',
              attributes: ['id', 'name']
            }],
            attributes: ['id', 'name', 'description', 'images', 'price']
          }]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully.',
      data: {
        order: updatedOrder
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating order status.',
      error: error.message
    });
  }
};

// Admin: Update payment status
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;

    // Validation
    const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];
    if (!payment_status || !validPaymentStatuses.includes(payment_status)) {
      return res.status(400).json({
        success: false,
        message: `Payment status must be one of: ${validPaymentStatuses.join(', ')}.`
      });
    }

    const order = await Order.findByPk(parseInt(id));

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    order.payment_status = payment_status;
    await order.save();

    // Fetch updated order
    const updatedOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{
            model: Product,
            as: 'product',
            include: [{
              model: Category,
              as: 'category',
              attributes: ['id', 'name']
            }],
            attributes: ['id', 'name', 'description', 'images', 'price']
          }]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(200).json({
      success: true,
      message: 'Payment status updated successfully.',
      data: {
        order: updatedOrder
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating payment status.',
      error: error.message
    });
  }
};

// Admin: Get order statistics
exports.getOrderStatistics = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;

    const where = {};
    if (start_date && end_date) {
      where.createdAt = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    // Total orders
    const totalOrders = await Order.count({ where });

    // Orders by status
    const ordersByStatus = await Order.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where,
      group: ['status'],
      raw: true
    });

    // Orders by payment status
    const ordersByPaymentStatus = await Order.findAll({
      attributes: [
        'payment_status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where,
      group: ['payment_status'],
      raw: true
    });

    // Total revenue (sum of paid orders)
    const revenueResult = await Order.findAll({
      attributes: [
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'total_revenue']
      ],
      where: {
        ...where,
        payment_status: 'paid'
      },
      raw: true
    });

    const totalRevenue = parseFloat(revenueResult[0]?.total_revenue || 0);

    // Average order value
    const avgOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0;

    // Recent orders count (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentOrders = await Order.count({
      where: {
        ...where,
        createdAt: {
          [Op.gte]: sevenDaysAgo
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Order statistics retrieved successfully.',
      data: {
        totalOrders,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        averageOrderValue: parseFloat(avgOrderValue),
        recentOrders,
        ordersByStatus: ordersByStatus.reduce((acc, item) => {
          acc[item.status] = parseInt(item.count);
          return acc;
        }, {}),
        ordersByPaymentStatus: ordersByPaymentStatus.reduce((acc, item) => {
          acc[item.payment_status] = parseInt(item.count);
          return acc;
        }, {})
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching order statistics.',
      error: error.message
    });
  }
};

