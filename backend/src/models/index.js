const sequelize = require('../config/db');
const { DataTypes } = require('sequelize');

const Customer = require('./Customer')(sequelize, DataTypes);
const Invoice = require('./Invoice')(sequelize, DataTypes);
const Product = require('./Product')(sequelize, DataTypes);
/**
 * RELATIONSHIP
 * One User → Many Addresses
 */
Customer.hasMany(Invoice, {
  foreignKey: 'customerId',
  as: 'invoices',
  onDelete: 'CASCADE',
});

Invoice.belongsTo(Customer, {
  foreignKey: 'customerId',
  as: 'Customer',
});

Invoice.hasMany(Product,{
  foreignKey:'invoiceId',
  as:'products',
  onDelete: 'CASCADE',
});

Product.belongsTo(Invoice,{
  foreignKey:'invoiceId',
  as:'invoices',
});

module.exports = {
  sequelize,
  Customer,
  Invoice,
  Product,
};
