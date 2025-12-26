const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Product = require('./Product');
const User = require('./User');

const Cart = sequelize.define('Cart', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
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
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: 1
    },
    comment: 'Quantity of product in cart'
  }
}, {
  tableName: 'carts',
  timestamps: true,
  indexes: [
    // Composite unique index for one cart item per user per product
    { 
      fields: ['user_id', 'product_id'],
      unique: true,
      name: 'unique_user_product_cart'
    },
    // Index for fetching user's cart
    { fields: ['user_id'] }
    // Note: product_id index is automatically created by foreign key
  ]
});

// Define associations
Cart.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'user',
  onDelete: 'CASCADE'
});

Cart.belongsTo(Product, { 
  foreignKey: 'product_id', 
  as: 'product',
  onDelete: 'CASCADE'
});

User.hasMany(Cart, { 
  foreignKey: 'user_id', 
  as: 'cartItems'
});

Product.hasMany(Cart, { 
  foreignKey: 'product_id', 
  as: 'cartItems'
});

module.exports = Cart;

