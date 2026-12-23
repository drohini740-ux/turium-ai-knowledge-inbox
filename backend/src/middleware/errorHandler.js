
const errorHandler = (err, req, res, next) => {
  console.error("Backend Error:", {
    message: err.message,
    method: req.method,
    url: req.originalUrl,
    timestamp: new Date().toISOString()
  });

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.statusCode
      ? err.message
      : "Internal server error."
  });
};

module.exports = errorHandler;
