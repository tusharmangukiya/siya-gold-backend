const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate, isUser } = require('../middleware/auth');

// All order routes require authentication and user role
router.use(authenticate);
router.use(isUser);

/**
 * @swagger
 * /api/user/orders/checkout:
 *   post:
 *     summary: Create order and initiate payment (User only)
 *     tags: [Order]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shipping_address
 *             properties:
 *               shipping_address:
 *                 type: object
 *                 required:
 *                   - name
 *                   - address
 *                   - city
 *                   - state
 *                   - pincode
 *                   - phone
 *                 properties:
 *                   name:
 *                     type: string
 *                     example: "John Doe"
 *                   address:
 *                     type: string
 *                     example: "123 Main Street"
 *                   city:
 *                     type: string
 *                     example: "Mumbai"
 *                   state:
 *                     type: string
 *                     example: "Maharashtra"
 *                   pincode:
 *                     type: string
 *                     example: "400001"
 *                   phone:
 *                     type: string
 *                     example: "+919876543210"
 *               billing_address:
 *                 type: object
 *                 description: Optional, defaults to shipping_address if not provided
 *     responses:
 *       201:
 *         description: Order created successfully. Payment details returned.
 *       400:
 *         description: Bad request (validation error, empty cart, or insufficient stock)
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.post('/orders/checkout', orderController.checkout);

/**
 * @swagger
 * /api/user/orders/verify-payment:
 *   post:
 *     summary: Verify payment and confirm order (User only)
 *     tags: [Order]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - order_id
 *               - razorpay_payment_id
 *               - razorpay_signature
 *             properties:
 *               order_id:
 *                 type: integer
 *                 example: 1
 *               razorpay_payment_id:
 *                 type: string
 *                 example: "pay_xxxxxxxxxxxxx"
 *               razorpay_signature:
 *                 type: string
 *                 example: "signature_string"
 *     responses:
 *       200:
 *         description: Payment verified successfully. Order confirmed.
 *       400:
 *         description: Bad request (validation error or payment verification failed)
 *       404:
 *         description: Order not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.post('/orders/verify-payment', orderController.verifyPayment);

/**
 * @swagger
 * /api/user/orders:
 *   get:
 *     summary: Get all orders (User only)
 *     tags: [Order]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, processing, confirmed, shipped, delivered, cancelled]
 *         description: Filter by order status
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Items per page
 *     responses:
 *       200:
 *         description: Orders retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.get('/orders', orderController.getMyOrders);

/**
 * @swagger
 * /api/user/orders/{id}:
 *   get:
 *     summary: Get order by ID (User only)
 *     tags: [Order]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order retrieved successfully
 *       404:
 *         description: Order not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.get('/orders/:id', orderController.getOrderById);

/**
 * @swagger
 * /api/user/orders/{id}/cancel:
 *   put:
 *     summary: Cancel order (User only)
 *     tags: [Order]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 *       400:
 *         description: Bad request (order cannot be cancelled)
 *       404:
 *         description: Order not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.put('/orders/:id/cancel', orderController.cancelOrder);

module.exports = router;

