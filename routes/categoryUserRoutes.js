const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');

// Public routes - no authentication required

// User Routes - Categories (Read-only)
/**
 * @swagger
 * /api/user/categories:
 *   get:
 *     summary: Get all categories (Public - Read-only)
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 */
router.get('/categories', categoryController.getCategories);

/**
 * @swagger
 * /api/user/categories/{id}:
 *   get:
 *     summary: Get category by ID (Public - Read-only)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Category retrieved successfully
 *       404:
 *         description: Category not found
 */
router.get('/categories/:id', categoryController.getCategory);

// User Routes - Subcategories (Read-only)
/**
 * @swagger
 * /api/user/subcategories:
 *   get:
 *     summary: Get all subcategories (Public - Read-only)
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Subcategories retrieved successfully
 */
router.get('/subcategories', categoryController.getSubcategories);

/**
 * @swagger
 * /api/user/subcategories/{id}:
 *   get:
 *     summary: Get subcategory by ID (Public - Read-only)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Subcategory retrieved successfully
 *       404:
 *         description: Subcategory not found
 */
router.get('/subcategories/:id', categoryController.getSubcategory);

/**
 * @swagger
 * /api/user/categories/{categoryId}/subcategories:
 *   get:
 *     summary: Get subcategories by category ID (Public - Read-only)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Subcategories retrieved successfully
 *       404:
 *         description: Category not found
 */
router.get('/categories/:categoryId/subcategories', categoryController.getSubcategoriesByCategory);

module.exports = router;

