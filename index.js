require('dotenv').config();
const path = require('path');
const express = require('express');
const pool = require('./src/config/db');
const productRoutes = require('./src/routes/productRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.checkConnection();
    res.json({
      status: 'ok',
      database: process.env.DB_NAME || 'lab_product',
    });
  } catch (err) {
    next(err);
  }
});

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
