/**
 * Wraps an async route handler so that any rejected promise is automatically
 * forwarded to Express's error-handling middleware via next(err).
 *
 * Without this, an unhandled rejection in an async handler will crash the
 * Node process instead of returning a 500 to the client.
 *
 * Usage:
 *   router.get('/foo', asyncHandler(myController));
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
