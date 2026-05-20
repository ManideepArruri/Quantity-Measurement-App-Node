// Sets up the Express app — middleware, routes, and error handler.
// Exported so it can be reused in tests without starting the server.

const express            = require('express');
const cors               = require('cors');
const measurementRoutes  = require('./routes/measurementRoutes');
const { errorHandler }   = require('./middleware/errorHandler');

const app = express();

// Built-in middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Quantity Measurement API is running' });
});

// All measurement routes live under /api/v1/quantities
app.use('/api/v1/quantities', measurementRoutes);

// 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({ status: 404, message: `Route not found: ${req.originalUrl}` });
});

// Global error handler — must be last
app.use(errorHandler);

module.exports = app;