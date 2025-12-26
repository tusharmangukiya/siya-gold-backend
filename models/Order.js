const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const Order = sequelize.define('Order', {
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
  order_number: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    comment: 'Unique order number'
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    },
    comment: 'Total order amount in INR'
  },
  status: {
    type: DataTypes.ENUM('pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled'),
    allowNull: false,
    defaultValue: 'pending',
    comment: 'Order status'
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
    allowNull: false,
    defaultValue: 'pending',
    comment: 'Payment status'
  },
  payment_method: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Payment method (e.g., razorpay, cash_on_delivery)'
  },
  razorpay_order_id: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    comment: 'Razorpay order ID'
  },
  razorpay_payment_id: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    comment: 'Razorpay payment ID'
  },
  razorpay_signature: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Razorpay payment signature'
  },
  shipping_address: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Shipping address details'
  },
  billing_address: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Billing address details'
  }
}, {
  tableName: 'orders',
  timestamps: true,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['order_number'] },
    { fields: ['status'] },
    { fields: ['payment_status'] },
    { fields: ['razorpay_order_id'] }
  ]
});

// Define associations
Order.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'user',
  onDelete: 'CASCADE'
});

User.hasMany(Order, { 
  foreignKey: 'user_id', 
  as: 'orders',
  onDelete: 'CASCADE'
});

module.exports = Order;

