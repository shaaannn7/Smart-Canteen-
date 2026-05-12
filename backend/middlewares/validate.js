const mongoose = require('mongoose');

/**
 * Validate that a string is a valid MongoDB ObjectId.
 */
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Middleware: reject requests where `req.params.id` is not a valid ObjectId.
 */
function validateObjectId(req, res, next) {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID format' });
  }
  next();
}

module.exports = { isValidObjectId, validateObjectId };
