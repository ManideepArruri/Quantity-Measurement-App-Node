// Global error handler — catches any error passed via next(err) and sends a clean JSON response.

const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);
  res.status(err.statusCode || 500).json({
    status:    err.statusCode || 500,
    message:   err.message || 'Internal Server Error',
    path:      req.originalUrl,
    timestamp: new Date().toISOString(),
  });
};

// Custom error class for domain errors (e.g. incompatible types, divide by zero)
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = { errorHandler, AppError };