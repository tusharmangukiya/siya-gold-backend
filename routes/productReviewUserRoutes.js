const express = require('express');
const router = express.Router();
const productReviewController = require('../controllers/productReviewController');
const { authenticate, isUser } = require('../middleware/auth');

// Public route - Get reviews (no authentication required)
/**
 * @swagger
 * /api/user/products/{product_id}/reviews:
 *   get:
 *     summary: Get all reviews for a product (Public)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: product_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: rating
 *         schema:
 *           type: integer
 *           enum: [1, 2, 3, 4, 5]
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [createdAt, rating]
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *     responses:
 *       200:
 *         description: Reviews retrieved successfully
 */
router.get('/products/:product_id/reviews', productReviewController.getProductReviews);

// Protected routes - require authentication
/**
 * @swagger
 * /api/user/product-reviews:
 *   post:
 *     summary: Create or update product review (Authentication required)
 *     tags: [User]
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
 *               - rating
 *             properties:
 *               product_id:
 *                 type: integer
 *                 example: 1
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 4
 *               review:
 *                 type: string
 *                 example: "Great product! Highly recommended."
 *     responses:
 *       201:
 *         description: Review created successfully
 *       200:
 *         description: Review updated successfully
 *       400:
 *         description: Bad request
 *       404:
 *         description: Product not found
 */
router.post('/product-reviews', authenticate, isUser, productReviewController.createOrUpdateReview);

/**
 * @swagger
 * /api/user/products/{product_id}/my-review:
 *   get:
 *     summary: Get own review for a product (Authentication required)
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: product_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Review retrieved successfully
 *       404:
 *         description: Review not found
 */
router.get('/products/:product_id/my-review', authenticate, isUser, productReviewController.getMyReview);

/**
 * @swagger
 * /api/user/product-reviews/{id}:
 *   delete:
 *     summary: Delete own product review (Authentication required)
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Review deleted successfully
 *       404:
 *         description: Review not found or no permission
 */
router.delete('/product-reviews/:id', authenticate, isUser, productReviewController.deleteMyReview);

module.exports = router;

