const { Op } = require('sequelize');
const ProductReview = require('../models/ProductReview');
const Product = require('../models/Product');
const User = require('../models/User');

// Helper function to calculate and update average rating
const updateProductAverageRating = async (productId) => {
  try {
    const reviews = await ProductReview.findAll({
      where: { product_id: productId },
      attributes: ['rating']
    });

    if (reviews.length === 0) {
      // No reviews, set average to 0
      await Product.update(
        { average_rating: 0.00 },
        { where: { id: productId } }
      );
      return 0.00;
    }

    // Calculate average rating
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = parseFloat((totalRating / reviews.length).toFixed(2));

    // Update product average rating
    await Product.update(
      { average_rating: averageRating },
      { where: { id: productId } }
    );

    return averageRating;
  } catch (error) {
    console.error('Error updating average rating:', error);
    throw error;
  }
};

// User: Create or update product review
exports.createOrUpdateReview = async (req, res) => {
  try {
    const { product_id, rating, review } = req.body;
    const userId = req.user.id;

    // Validation
    if (!product_id || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and rating are required.'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5.'
      });
    }

    // Check if product exists
    const product = await Product.findByPk(product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    // Check if user already reviewed this product
    const existingReview = await ProductReview.findOne({
      where: {
        product_id: parseInt(product_id),
        user_id: userId
      }
    });

    let productReview;
    let isUpdate = false;

    if (existingReview) {
      // Update existing review
      existingReview.rating = parseInt(rating);
      existingReview.review = review || null;
      await existingReview.save();
      productReview = existingReview;
      isUpdate = true;
    } else {
      // Create new review
      productReview = await ProductReview.create({
        product_id: parseInt(product_id),
        user_id: userId,
        rating: parseInt(rating),
        review: review || null
      });
    }

    // Update product average rating
    const averageRating = await updateProductAverageRating(product_id);

    // Fetch review with relations
    const reviewWithRelations = await ProductReview.findByPk(productReview.id, {
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'average_rating']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(isUpdate ? 200 : 201).json({
      success: true,
      message: isUpdate ? 'Review updated successfully.' : 'Review created successfully.',
      data: {
        review: reviewWithRelations,
        product_average_rating: averageRating
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating/updating review.',
      error: error.message
    });
  }
};

// User: Get own review for a product
exports.getMyReview = async (req, res) => {
  try {
    const { product_id } = req.params;
    const userId = req.user.id;

    const review = await ProductReview.findOne({
      where: {
        product_id: parseInt(product_id),
        user_id: userId
      },
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'average_rating']
        }
      ]
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found for this product.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Review retrieved successfully.',
      data: {
        review
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching review.',
      error: error.message
    });
  }
};

// User: Delete own review
exports.deleteMyReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const review = await ProductReview.findOne({
      where: {
        id: parseInt(id),
        user_id: userId
      }
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or you do not have permission to delete it.'
      });
    }

    const productId = review.product_id;
    await review.destroy();

    // Update product average rating
    await updateProductAverageRating(productId);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting review.',
      error: error.message
    });
  }
};

// User: Get all reviews for a product
exports.getProductReviews = async (req, res) => {
  try {
    const { product_id } = req.params;
    const {
      page = 1,
      limit = 10,
      rating,
      sort_by = 'createdAt',
      order = 'DESC'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {
      product_id: parseInt(product_id)
    };

    if (rating) {
      where.rating = parseInt(rating);
    }

    // Build order clause
    const orderBy = [[sort_by, order.toUpperCase()]];

    // Fetch reviews
    const { count, rows: reviews } = await ProductReview.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: orderBy,
      limit: limitNum,
      offset: offset
    });

    // Get product average rating
    const product = await Product.findByPk(product_id, {
      attributes: ['id', 'name', 'average_rating']
    });

    res.status(200).json({
      success: true,
      message: 'Reviews retrieved successfully.',
      data: {
        product: product ? {
          id: product.id,
          name: product.name,
          average_rating: product.average_rating
        } : null,
        reviews,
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
      message: 'Error fetching reviews.',
      error: error.message
    });
  }
};

// Admin: Get all reviews
exports.getAllReviews = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      product_id,
      user_id,
      rating,
      sort_by = 'createdAt',
      order = 'DESC'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    if (product_id) {
      where.product_id = parseInt(product_id);
    }

    if (user_id) {
      where.user_id = parseInt(user_id);
    }

    if (rating) {
      where.rating = parseInt(rating);
    }

    // Build order clause
    const orderBy = [[sort_by, order.toUpperCase()]];

    // Fetch reviews
    const { count, rows: reviews } = await ProductReview.findAndCountAll({
      where,
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'average_rating']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: orderBy,
      limit: limitNum,
      offset: offset
    });

    res.status(200).json({
      success: true,
      message: 'Reviews retrieved successfully.',
      data: {
        reviews,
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
      message: 'Error fetching reviews.',
      error: error.message
    });
  }
};

// Admin: Delete any review
exports.deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await ProductReview.findByPk(id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.'
      });
    }

    const productId = review.product_id;
    await review.destroy();

    // Update product average rating
    await updateProductAverageRating(productId);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting review.',
      error: error.message
    });
  }
};

