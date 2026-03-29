const express = require('express');
const cors = require("cors"); 
const customerRoutes = require('./routes/customer.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const productRoutes = require('./routes/product.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors({
  origin: "http://localhost:3001"
}));

/**
 * Parse JSON request body
 */
app.use(express.json());

/**
 * Routes
 */
app.use('/api', customerRoutes);
app.use('/api', invoiceRoutes);
app.use('/api', productRoutes);

/**
 * Error handler must be LAST
 */
app.use(errorHandler);

module.exports = app;