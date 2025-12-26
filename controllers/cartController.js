const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Category = require('../models/Category');

// User: Add product to cart
exports.addToCart = async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const userId = req.user.id;

    // Validation
    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required.'
      });
    }

    const qty = parseInt(quantity) || 1;
    if (qty < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1.'
      });
    }

    // Check if product exists
    const product = await Product.findByPk(product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    // Check if product is in stock
    if (product.quantity < qty) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Only ${product.quantity} items available.`
      });
    }

    // Check if item already exists in cart
    const existingCartItem = await Cart.findOne({
      where: {
        user_id: userId,
        product_id: parseInt(product_id)
      }
    });

    let cartItem;
    let isUpdate = false;

    if (existingCartItem) {
      // Update quantity
      const newQuantity = existingCartItem.quantity + qty;
      
      // Check stock availability for new quantity
      if (product.quantity < newQuantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Cannot add ${qty} more items. Only ${product.quantity - existingCartItem.quantity} items available.`
        });
      }

      existingCartItem.quantity = newQuantity;
      await existingCartItem.save();
      cartItem = existingCartItem;
      isUpdate = true;
    } else {
      // Create new cart item
      cartItem = await Cart.create({
        user_id: userId,
        product_id: parseInt(product_id),
        quantity: qty
      });
    }

    // Fetch cart item with product details
    const cartItemWithProduct = await Cart.findByPk(cartItem.id, {
      include: [{
        model: Product,
        as: 'product',
        include: [{
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }],
        attributes: ['id', 'name', 'description', 'images', 'price', 'quantity', 'average_rating']
      }]
    });

    res.status(isUpdate ? 200 : 201).json({
      success: true,
      message: isUpdate ? 'Cart updated successfully.' : 'Product added to cart successfully.',
      data: {
        cartItem: cartItemWithProduct
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding product to cart.',
      error: error.message
    });
  }
};

// User: Get all cart items
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const cartItems = await Cart.findAll({
      where: { user_id: userId },
      include: [{
        model: Product,
        as: 'product',
        include: [{
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }],
        attributes: ['id', 'name', 'description', 'images', 'price', 'quantity', 'average_rating']
      }],
      order: [['createdAt', 'DESC']]
    });

    // Calculate total
    let total = 0;
    cartItems.forEach(item => {
      total += parseFloat(item.product.price) * item.quantity;
    });

    res.status(200).json({
      success: true,
      message: 'Cart retrieved successfully.',
      data: {
        cartItems,
        total: parseFloat(total.toFixed(2)),
        itemCount: cartItems.length,
        totalQuantity: cartItems.reduce((sum, item) => sum + item.quantity, 0)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching cart.',
      error: error.message
    });
  }
};

// User: Update cart item quantity
exports.updateCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const userId = req.user.id;

    // Validation
    if (!quantity || parseInt(quantity) < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1.'
      });
    }

    const qty = parseInt(quantity);

    // Find cart item
    const cartItem = await Cart.findOne({
      where: {
        id: parseInt(id),
        user_id: userId
      },
      include: [{
        model: Product,
        as: 'product'
      }]
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.'
      });
    }

    // Check stock availability
    if (cartItem.product.quantity < qty) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Only ${cartItem.product.quantity} items available.`
      });
    }

    // Update quantity
    cartItem.quantity = qty;
    await cartItem.save();

    // Fetch updated cart item with product details
    const updatedCartItem = await Cart.findByPk(cartItem.id, {
      include: [{
        model: Product,
        as: 'product',
        include: [{
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }],
        attributes: ['id', 'name', 'description', 'images', 'price', 'quantity', 'average_rating']
      }]
    });

    res.status(200).json({
      success: true,
      message: 'Cart item updated successfully.',
      data: {
        cartItem: updatedCartItem
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating cart item.',
      error: error.message
    });
  }
};

// User: Remove item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const cartItem = await Cart.findOne({
      where: {
        id: parseInt(id),
        user_id: userId
      }
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.'
      });
    }

    await cartItem.destroy();

    res.status(200).json({
      success: true,
      message: 'Item removed from cart successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error removing item from cart.',
      error: error.message
    });
  }
};

// User: Clear entire cart
exports.clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    await Cart.destroy({
      where: { user_id: userId }
    });

    res.status(200).json({
      success: true,
      message: 'Cart cleared successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error clearing cart.',
      error: error.message
    });
  }
};

// User: Get cart item count
exports.getCartCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const count = await Cart.count({
      where: { user_id: userId }
    });

    const totalQuantity = await Cart.sum('quantity', {
      where: { user_id: userId }
    }) || 0;

    res.status(200).json({
      success: true,
      data: {
        itemCount: count,
        totalQuantity: totalQuantity
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching cart count.',
      error: error.message
    });
  }
};

