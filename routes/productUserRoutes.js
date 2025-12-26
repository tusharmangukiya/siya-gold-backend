const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Public routes - no authentication required

/**
 * @swagger
 * /api/user/products:
 *   get:
 *     summary: Get all products with filters (Public - Read-only)
 *     tags: [User]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: min_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: max_price
 *         schema:
 *           type: number
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [clicks, orders, createdAt, name, price, average_rating]
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *     responses:
 *       200:
 *         description: Products retrieved successfully
 */
router.get('/products', productController.getProducts);

/**
 * @swagger
 * /api/user/products/{id}:
 *   get:
 *     summary: Get product by ID (Public - Increments clicks)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product retrieved successfully
 *       404:
 *         description: Product not found
 */
router.get('/products/:id', productController.getProduct);

/**
 * @swagger
 * /api/user/products/{id}/similar:
 *   get:
 *     summary: Get similar products based on similar categories (Public)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Similar products retrieved successfully
 *       404:
 *         description: Product not found
 */
router.get('/products/:id/similar', productController.getSimilarProducts);

module.exports = router;

