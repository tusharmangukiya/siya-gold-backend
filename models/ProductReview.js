const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Product = require('./Product');
const User = require('./User');

const ProductReview = sequelize.define('ProductReview', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Product,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    },
    comment: 'Rating from 1 to 5'
  },
  review: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Review text/comment'
  }
}, {
  tableName: 'product_reviews',
  timestamps: true,
  indexes: [
    // Composite unique index for one review per user per product
    { 
      fields: ['product_id', 'user_id'],
      unique: true,
      name: 'unique_user_product_review'
    },
    // Index for rating filtering
    { fields: ['rating'] }
    // Note: product_id and user_id indexes are automatically created by foreign keys
  ]
});

// Define associations
ProductReview.belongsTo(Product, { 
  foreignKey: 'product_id', 
  as: 'product',
  onDelete: 'CASCADE'
});

ProductReview.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'user',
  onDelete: 'CASCADE'
});

Product.hasMany(ProductReview, { 
  foreignKey: 'product_id', 
  as: 'reviews'
});

User.hasMany(ProductReview, { 
  foreignKey: 'user_id', 
  as: 'reviews'
});

module.exports = ProductReview;

