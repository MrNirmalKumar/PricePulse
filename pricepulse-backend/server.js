require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/db');
const priceRoutes = require('./routes/priceRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api', priceRoutes);

// Health Check
app.get('/health', (req, res) => res.status(200).json({
  status: 'OK',
  message: 'PricePulse Nodes Active',
  dbMode: db.getMode()
}));

// Error Handler (including Multer upload errors)
app.use((err, req, res, next) => {
  if (err) {
    console.error('Server Error:', err.message);
    return res.status(err.status || 400).json({ error: err.message || 'Bad Request' });
  }
  next();
});

// 404 Handler
app.use((req, res) => res.status(404).json({ error: 'Endpoint Uncharted' }));

app.listen(PORT, () => console.log(`PricePulse Advanced Core: Running on Port ${PORT} 🚀`));
