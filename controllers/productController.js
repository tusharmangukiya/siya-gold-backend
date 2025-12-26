const { Op } = require('sequelize');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { getImageUrls } = require('../config/multer');

// Admin: Create product
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, quantity, category_id, similar_categories, custom_items } = req.body;

    // Validation
    if (!name || !price || !category_id) {
      return res.status(400).json({
        success: false,
        message: 'Name, price, and category are required.'
      });
    }

    // Validate category exists
    const category = await Category.findByPk(category_id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.'
      });
    }

    // Validate similar categories if provided
    if (similar_categories && Array.isArray(similar_categories) && similar_categories.length > 0) {
      const similarCats = await Category.findAll({
        where: { id: { [Op.in]: similar_categories } }
      });
      
      if (similarCats.length !== similar_categories.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more similar categories not found.'
        });
      }
    }

    // Get uploaded image paths
    const imagePaths = getImageUrls(req);

    // Parse similar_categories if it's a string
    let similarCategoriesArray = [];
    if (similar_categories) {
      if (typeof similar_categories === 'string') {
        try {
          similarCategoriesArray = JSON.parse(similar_categories);
        } catch (e) {
          similarCategoriesArray = similar_categories.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        }
      } else if (Array.isArray(similar_categories)) {
        similarCategoriesArray = similar_categories;
      }
    }

    // Create product
    const product = await Product.create({
      name: name.trim(),
      description: description || null,
      images: imagePaths,
      price: parseFloat(price),
      quantity: parseInt(quantity) || 0,
      category_id: parseInt(category_id),
      similar_categories: similarCategoriesArray,
      custom_items: custom_items || null,
      clicks: 0
    });

    // Fetch with category relation
    const productWithCategory = await Product.findByPk(product.id, {
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      data: {
        product: productWithCategory
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating product.',
      error: error.message
    });
  }
};

// Admin: Get all products with filters and sorting
exports.getAllProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category_id,
      search,
      min_price,
      max_price,
      sort_by = 'createdAt',
      order = 'DESC'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    if (category_id) {
      where.category_id = parseInt(category_id);
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    if (min_price || max_price) {
      where.price = {};
      if (min_price) where.price[Op.gte] = parseFloat(min_price);
      if (max_price) where.price[Op.lte] = parseFloat(max_price);
    }

    // Build order clause
    let orderBy = [[sort_by, order.toUpperCase()]];
    
    // Handle special sorting cases
    if (sort_by === 'orders') {
      // If you have an orders field or need to calculate from order_items
      // For now, we'll sort by clicks as a placeholder
      orderBy = [['clicks', order.toUpperCase()]];
    }
    
    // Validate sort_by field (allowed fields)
    const allowedSortFields = ['clicks', 'orders', 'createdAt', 'name', 'price', 'average_rating'];
    if (!allowedSortFields.includes(sort_by)) {
      orderBy = [['createdAt', order.toUpperCase()]];
    }

    // Fetch products
    const { count, rows: products } = await Product.findAndCountAll({
      where,
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name']
      }],
      order: orderBy,
      limit: limitNum,
      offset: offset
    });

    res.status(200).json({
      success: true,
      message: 'Products retrieved successfully.',
      data: {
        products,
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
      message: 'Error fetching products.',
      error: error.message
    });
  }
};

// Admin: Get product by ID
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id, {
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name']
      }]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product retrieved successfully.',
      data: {
        product
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product.',
      error: error.message
    });
  }
};

// Admin: Update product
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, quantity, category_id, similar_categories, custom_items } = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    // Validate category if provided
    if (category_id) {
      const category = await Category.findByPk(category_id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found.'
        });
      }
      product.category_id = parseInt(category_id);
    }

    // Validate similar categories if provided
    if (similar_categories !== undefined) {
      let similarCategoriesArray = [];
      if (similar_categories) {
        if (typeof similar_categories === 'string') {
          try {
            similarCategoriesArray = JSON.parse(similar_categories);
          } catch (e) {
            similarCategoriesArray = similar_categories.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
          }
        } else if (Array.isArray(similar_categories)) {
          similarCategoriesArray = similar_categories;
        }
        
        if (similarCategoriesArray.length > 0) {
          const similarCats = await Category.findAll({
            where: { id: { [Op.in]: similarCategoriesArray } }
          });
          
          if (similarCats.length !== similarCategoriesArray.length) {
            return res.status(400).json({
              success: false,
              message: 'One or more similar categories not found.'
            });
          }
        }
      }
      product.similar_categories = similarCategoriesArray;
    }

    // Update fields
    if (name) product.name = name.trim();
    if (description !== undefined) product.description = description;
    if (price) product.price = parseFloat(price);
    if (quantity !== undefined) product.quantity = parseInt(quantity);
    if (custom_items !== undefined) product.custom_items = custom_items;

    // Handle new images if uploaded
    if (req.files && req.files.length > 0) {
      const newImagePaths = getImageUrls(req);
      // Merge with existing images or replace
      const existingImages = product.images || [];
      product.images = [...existingImages, ...newImagePaths];
    }

    await product.save();

    // Fetch updated product with relations
    const updatedProduct = await Product.findByPk(product.id, {
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name']
      }]
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: {
        product: updatedProduct
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating product.',
      error: error.message
    });
  }
};

// Admin: Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    // Delete associated images from filesystem
    if (product.images && Array.isArray(product.images)) {
      const fs = require('fs');
      const path = require('path');
      
      product.images.forEach(imagePath => {
        const fullPath = path.join(__dirname, '..', imagePath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      });
    }

    await product.destroy();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting product.',
      error: error.message
    });
  }
};

// User: Get all products (read-only with filters)
exports.getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category_id,
      search,
      min_price,
      max_price,
      sort_by = 'createdAt',
      order = 'DESC'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    if (category_id) {
      where.category_id = parseInt(category_id);
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    if (min_price || max_price) {
      where.price = {};
      if (min_price) where.price[Op.gte] = parseFloat(min_price);
      if (max_price) where.price[Op.lte] = parseFloat(max_price);
    }

    // Build order clause
    let orderBy = [[sort_by, order.toUpperCase()]];
    
    if (sort_by === 'orders') {
      orderBy = [['clicks', order.toUpperCase()]];
    }
    
    // Validate sort_by field (allowed fields)
    const allowedSortFields = ['clicks', 'orders', 'createdAt', 'name', 'price', 'average_rating'];
    if (!allowedSortFields.includes(sort_by)) {
      orderBy = [['createdAt', order.toUpperCase()]];
    }

    // Fetch products
    const { count, rows: products } = await Product.findAndCountAll({
      where,
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name']
      }],
      order: orderBy,
      limit: limitNum,
      offset: offset
    });

    res.status(200).json({
      success: true,
      message: 'Products retrieved successfully.',
      data: {
        products,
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
      message: 'Error fetching products.',
      error: error.message
    });
  }
};

// User: Get product by ID (increment clicks)
exports.getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id, {
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name']
      }]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    // Increment clicks
    product.clicks += 1;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product retrieved successfully.',
      data: {
        product
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product.',
      error: error.message
    });
  }
};

// Get similar products based on similar_categories
exports.getSimilarProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10 } = req.query;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const similarCategoryIds = product.similar_categories || [];
    
    if (similarCategoryIds.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No similar categories found for this product.',
        data: {
          products: []
        }
      });
    }

    // Get products from similar categories, excluding current product
    const similarProducts = await Product.findAll({
      where: {
        category_id: { [Op.in]: similarCategoryIds },
        id: { [Op.ne]: id }
      },
      include: [{
        model: Category,
        as: 'category',
        attributes: ['id', 'name']
      }],
      order: [['clicks', 'DESC'], ['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    res.status(200).json({
      success: true,
      message: 'Similar products retrieved successfully.',
      data: {
        products: similarProducts,
        count: similarProducts.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching similar products.',
      error: error.message
    });
  }
};

