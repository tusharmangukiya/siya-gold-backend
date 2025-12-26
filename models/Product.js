const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Category = require('./Category');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 255]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  images: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: 'Array of image paths'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Category,
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  similar_categories: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: 'Array of category IDs for similar products'
  },
  clicks: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  custom_items: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
    comment: 'Long string for custom items data'
  },
  average_rating: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0,
      max: 5
    },
    comment: 'Average rating calculated from reviews (0.00 to 5.00)'
  }
}, {
  tableName: 'products',
  timestamps: true,
  indexes: [
    // Index for sorting by clicks
    { fields: ['clicks'] },
    // Index for sorting by creation date
    { fields: ['createdAt'] },
    // Index for search by name
    { fields: ['name'] },
    // Index for sorting by average rating
    { fields: ['average_rating'] }
    // Note: category_id index is automatically created by foreign key
  ]
});

// Define associations
Product.belongsTo(Category, { 
  foreignKey: 'category_id', 
  as: 'category',
  onDelete: 'RESTRICT'
});

Category.hasMany(Product, { 
  foreignKey: 'category_id', 
  as: 'products'
});

module.exports = Product;

