const { Op } = require('sequelize');
const Blog = require('../models/Blog');
const { getImageUrl } = require('../config/multerBlog');
const fs = require('fs');
const path = require('path');

// Admin: Create blog
exports.createBlog = async (req, res) => {
  try {
    const { title, description } = req.body;

    // Validation
    if (!title || title.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Title is required and must be at least 2 characters long.'
      });
    }

    // Get uploaded image path
    const imageUrl = getImageUrl(req);

    // Create blog
    const blog = await Blog.create({
      title: title.trim(),
      description: description || null,
      image: imageUrl,
      like: 0,
      dislike: 0
    });

    res.status(201).json({
      success: true,
      message: 'Blog created successfully.',
      data: {
        blog
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating blog.',
      error: error.message
    });
  }
};

// Admin: Get all blogs with filters
exports.getAllBlogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      sort_by = 'createdAt',
      order = 'DESC'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    // Build order clause
    const orderBy = [[sort_by, order.toUpperCase()]];

    // Fetch blogs
    const { count, rows: blogs } = await Blog.findAndCountAll({
      where,
      order: orderBy,
      limit: limitNum,
      offset: offset
    });

    res.status(200).json({
      success: true,
      message: 'Blogs retrieved successfully.',
      data: {
        blogs,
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
      message: 'Error fetching blogs.',
      error: error.message
    });
  }
};

// Admin: Get blog by ID
exports.getBlogById = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findByPk(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog retrieved successfully.',
      data: {
        blog
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching blog.',
      error: error.message
    });
  }
};

// Admin: Update blog
exports.updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    const blog = await Blog.findByPk(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.'
      });
    }

    // Update fields
    if (title) {
      if (title.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Title must be at least 2 characters long.'
        });
      }
      blog.title = title.trim();
    }

    if (description !== undefined) {
      blog.description = description;
    }

    // Handle new image if uploaded
    if (req.file) {
      // Delete old image if exists
      if (blog.image) {
        const oldImagePath = blog.image.replace(/^https?:\/\/[^\/]+/, '');
        const fullPath = path.join(__dirname, '..', oldImagePath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }
      
      // Set new image
      blog.image = getImageUrl(req);
    }

    await blog.save();

    res.status(200).json({
      success: true,
      message: 'Blog updated successfully.',
      data: {
        blog
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating blog.',
      error: error.message
    });
  }
};

// Admin: Delete blog
exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findByPk(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.'
      });
    }

    // Delete associated image from filesystem
    if (blog.image) {
      const imagePath = blog.image.replace(/^https?:\/\/[^\/]+/, '');
      const fullPath = path.join(__dirname, '..', imagePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }

    await blog.destroy();

    res.status(200).json({
      success: true,
      message: 'Blog deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting blog.',
      error: error.message
    });
  }
};

// User: Get all blogs (read-only with filters)
exports.getBlogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      sort_by = 'createdAt',
      order = 'DESC'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    // Build order clause
    const orderBy = [[sort_by, order.toUpperCase()]];

    // Fetch blogs
    const { count, rows: blogs } = await Blog.findAndCountAll({
      where,
      order: orderBy,
      limit: limitNum,
      offset: offset
    });

    res.status(200).json({
      success: true,
      message: 'Blogs retrieved successfully.',
      data: {
        blogs,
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
      message: 'Error fetching blogs.',
      error: error.message
    });
  }
};

// User: Get blog by ID (read-only)
exports.getBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findByPk(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Blog retrieved successfully.',
      data: {
        blog
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching blog.',
      error: error.message
    });
  }
};

// User: Like blog
exports.likeBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findByPk(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.'
      });
    }

    blog.like += 1;
    await blog.save();

    res.status(200).json({
      success: true,
      message: 'Blog liked successfully.',
      data: {
        blog
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error liking blog.',
      error: error.message
    });
  }
};

// User: Dislike blog
exports.dislikeBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findByPk(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found.'
      });
    }

    blog.dislike += 1;
    await blog.save();

    res.status(200).json({
      success: true,
      message: 'Blog disliked successfully.',
      data: {
        blog
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error disliking blog.',
      error: error.message
    });
  }
};

