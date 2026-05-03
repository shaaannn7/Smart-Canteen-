/**
 * Global error-handling middleware.
 * This is the single catch-all for every error in the app — whether thrown
 * explicitly, forwarded by asyncHandler, or triggered by malformed requests.
 *
 * Mount this AFTER all routes in server.js:
 *   app.use(errorHandler);
 */
function errorHandler(err, req, res, _next) {
  // Log full error in dev, just message in prod
  const isDev = process.env.NODE_ENV !== 'production';
  if (isDev) {
    console.error('─── ERROR ───');
    console.error(err);
  } else {
    console.error(`[${new Date().toISOString()}] ${err.message}`);
  }

  // --- Mongoose Validation Error ---
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: messages
    });
  }

  // --- Mongoose Cast Error (e.g. invalid ObjectId in a query) ---
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: `Invalid value for ${err.path}: ${err.value}`
    });
  }

  // --- Mongoose Duplicate Key (e.g. unique index violation) ---
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      error: `Duplicate value for '${field}'`
    });
  }

  // --- Multer Errors (file upload) ---
  if (err.name === 'MulterError') {
    const messages = {
      LIMIT_FILE_SIZE: 'File too large. Maximum size is 5 MB.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field.',
    };
    return res.status(400).json({
      success: false,
      error: messages[err.code] || err.message
    });
  }

  // --- Malformed JSON body ---
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'Malformed JSON in request body'
    });
  }

  // --- Generic fallback ---
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: isDev ? err.message : 'Internal server error'
  });
}

module.exports = errorHandler;
