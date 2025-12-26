const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticate, isUser } = require('../middleware/auth');

// All cart routes require authentication and user role
router.use(authenticate);
router.use(isUser);

/**
 * @swagger
 * /api/user/cart:
 *   post:
 *     summary: Add product to cart (User only)
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - product_id
 *             properties:
 *               product_id:
 *                 type: integer
 *                 example: 1
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 default: 1
 *                 example: 2
 *     responses:
 *       201:
 *         description: Product added to cart successfully
 *       200:
 *         description: Cart updated successfully (if item already exists)
 *       400:
 *         description: Bad request (validation error or insufficient stock)
 *       404:
 *         description: Product not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.post('/cart', cartController.addToCart);

/**
 * @swagger
 * /api/user/cart:
 *   get:
 *     summary: Get all cart items (User only)
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     cartItems:
 *                       type: array
 *                       items:
 *                         type: object
 *                     total:
 *                       type: number
 *                       example: 199.99
 *                     itemCount:
 *                       type: integer
 *                     totalQuantity:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.get('/cart', cartController.getCart);

/**
 * @swagger
 * /api/user/cart/count:
 *   get:
 *     summary: Get cart item count (User only)
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart count retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     itemCount:
 *                       type: integer
 *                     totalQuantity:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.get('/cart/count', cartController.getCartCount);

/**
 * @swagger
 * /api/user/cart/{id}:
 *   put:
 *     summary: Update cart item quantity (User only)
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Cart item ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 3
 *     responses:
 *       200:
 *         description: Cart item updated successfully
 *       400:
 *         description: Bad request (validation error or insufficient stock)
 *       404:
 *         description: Cart item not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.put('/cart/:id', cartController.updateCartItem);

/**
 * @swagger
 * /api/user/cart/{id}:
 *   delete:
 *     summary: Remove item from cart (User only)
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Cart item ID
 *     responses:
 *       200:
 *         description: Item removed from cart successfully
 *       404:
 *         description: Cart item not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.delete('/cart/:id', cartController.removeFromCart);

/**
 * @swagger
 * /api/user/cart/clear:
 *   delete:
 *     summary: Clear entire cart (User only)
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (User role required)
 */
router.delete('/cart/clear', cartController.clearCart);

module.exports = router;

