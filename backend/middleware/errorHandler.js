// Global Error Handling Middleware
function errorHandler(err, req, res, next) {
  console.error('Error Details:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    code: err.code
  });

  // Handle MySQL Database Errors
  if (err.code && err.code.startsWith('ER_')) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'A record with this information already exists.',
        error: 'DuplicateEntry'
      });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        success: false,
        message: 'Database integrity violation: referencing records do not exist or are locked.',
        error: 'ForeignKeyViolation'
      });
    }
    return res.status(500).json({
      success: false,
      message: 'A database error occurred while processing your request.',
      error: 'DatabaseError'
    });
  }

  // Handle custom errors thrown in application
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: err.name || 'ServerError'
  });
}

module.exports = errorHandler;
