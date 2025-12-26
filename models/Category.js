const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Category = sequelize.define('Category', {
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
      len: [2, 100]
    }
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'categories',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
    comment: 'If null, it is a category. If set, it is a subcategory of that category.'
  }
}, {
  tableName: 'categories',
  timestamps: true
});

// Self-referential relationship - defined after model creation
// Categories have many subcategories
Category.hasMany(Category, { 
  foreignKey: 'category_id', 
  as: 'subcategories',
  onDelete: 'CASCADE'
});

// Subcategories belong to a category
Category.belongsTo(Category, { 
  foreignKey: 'category_id', 
  as: 'parent',
  onDelete: 'CASCADE'
});

module.exports = Category;

