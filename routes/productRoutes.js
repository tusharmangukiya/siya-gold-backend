const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { uploadMultiple } = require('../config/multer');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(isAdmin);

/**
 * @swagger
 * /api/admin/products:
 *   post:
 *     summary: Create a new product (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - category_id
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Product Name"
 *               description:
 *                 type: string
 *                 example: "Product Description"
 *               price:
 *                 type: number
 *                 format: float
 *                 example: 99.99
 *               quantity:
 *                 type: integer
 *                 example: 100
 *               category_id:
 *                 type: integer
 *                 example: 1
 *               similar_categories:
 *                 type: string
 *                 description: JSON array or comma-separated category IDs
 *                 example: "[2,3,4]"
 *               custom_items:
 *                 type: string
 *                 example: "Custom items data"
 *               images:
 *                 type: string
 *                 format: binary
 *                 description: Multiple image files (max 10, 5MB each). You can select multiple files by holding Ctrl/Cmd while selecting.
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Bad request
 *       404:
 *         description: Category not found
 */
router.post('/products', uploadMultiple, productController.createProduct);

/**
 * @swagger
 * /api/admin/products:
 *   get:
 *     summary: Get all products with filters (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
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
router.get('/products', productController.getAllProducts);

/**
 * @swagger
 * /api/admin/products/{id}:
 *   get:
 *     summary: Get product by ID (Admin only)
 *     tags: [Admin]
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
 *         description: Product retrieved successfully
 *       404:
 *         description: Product not found
 */
router.get('/products/:id', productController.getProductById);

/**
 * @swagger
 * /api/admin/products/{id}:
 *   put:
 *     summary: Update product (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Updated Product Name"
 *               description:
 *                 type: string
 *                 example: "Updated Description"
 *               price:
 *                 type: number
 *                 format: float
 *                 example: 149.99
 *               quantity:
 *                 type: integer
 *                 example: 50
 *               category_id:
 *                 type: integer
 *                 example: 2
 *               similar_categories:
 *                 type: string
 *                 description: JSON array or comma-separated category IDs
 *                 example: "[5,6,7]"
 *               custom_items:
 *                 type: string
 *                 example: "Updated custom items"
 *               images:
 *                 type: string
 *                 format: binary
 *                 description: New images to add (max 10, 5MB each). You can select multiple files by holding Ctrl/Cmd while selecting.
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       404:
 *         description: Product not found
 */
router.put('/products/:id', uploadMultiple, productController.updateProduct);

/**
 * @swagger
 * /api/admin/products/{id}:
 *   delete:
 *     summary: Delete product (Admin only)
 *     tags: [Admin]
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
 *         description: Product deleted successfully
 *       404:
 *         description: Product not found
 */
router.delete('/products/:id', productController.deleteProduct);

module.exports = router;

