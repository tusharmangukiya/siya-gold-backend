const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');

// Public routes - no authentication required

/**
 * @swagger
 * /api/user/blogs:
 *   get:
 *     summary: Get all blogs with filters (Public - Read-only)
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
router.get('/blogs', blogController.getBlogs);

/**
 * @swagger
 * /api/user/blogs/{id}:
 *   get:
 *     summary: Get blog by ID (Public - Read-only)
 *     tags: [User]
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
router.get('/blogs/:id', blogController.getBlog);

/**
 * @swagger
 * /api/user/blogs/{id}/like:
 *   post:
 *     summary: Like a blog (Public)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Blog liked successfully
 *       404:
 *         description: Blog not found
 */
router.post('/blogs/:id/like', blogController.likeBlog);

/**
 * @swagger
 * /api/user/blogs/{id}/dislike:
 *   post:
 *     summary: Dislike a blog (Public)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Blog disliked successfully
 *       404:
 *         description: Blog not found
 */
router.post('/blogs/:id/dislike', blogController.dislikeBlog);

module.exports = router;

