const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { authenticate, isAdmin } = require('../middleware/auth');
const { uploadSingle } = require('../config/multerBlog');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(isAdmin);

/**
 * @swagger
 * /api/admin/blogs:
 *   post:
 *     summary: Create a new blog (Admin only)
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
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Blog Title"
 *               description:
 *                 type: string
 *                 example: "Blog description content"
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Blog image (max 5MB)
 *     responses:
 *       201:
 *         description: Blog created successfully
 *       400:
 *         description: Bad request
 */
router.post('/blogs', uploadSingle, blogController.createBlog);

/**
 * @swagger
 * /api/admin/blogs:
 *   get:
 *     summary: Get all blogs with filters (Admin only)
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
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           enum: [like, dislike, createdAt, title]
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *     responses:
 *       200:
 *         description: Blogs retrieved successfully
 */
router.get('/blogs', blogController.getAllBlogs);

/**
 * @swagger
 * /api/admin/blogs/{id}:
 *   get:
 *     summary: Get blog by ID (Admin only)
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
 *         description: Blog retrieved successfully
 *       404:
 *         description: Blog not found
 */
router.get('/blogs/:id', blogController.getBlogById);

/**
 * @swagger
 * /api/admin/blogs/{id}:
 *   put:
 *     summary: Update blog (Admin only)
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
 *               title:
 *                 type: string
 *                 example: "Updated Blog Title"
 *               description:
 *                 type: string
 *                 example: "Updated description"
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: New blog image (max 5MB)
 *     responses:
 *       200:
 *         description: Blog updated successfully
 *       404:
 *         description: Blog not found
 */
router.put('/blogs/:id', uploadSingle, blogController.updateBlog);

/**
 * @swagger
 * /api/admin/blogs/{id}:
 *   delete:
 *     summary: Delete blog (Admin only)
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
 *         description: Blog deleted successfully
 *       404:
 *         description: Blog not found
 */
router.delete('/blogs/:id', blogController.deleteBlog);

module.exports = router;

