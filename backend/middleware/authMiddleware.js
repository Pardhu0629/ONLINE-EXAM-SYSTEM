const jwt = require('jsonwebtoken');

// Middleware to verify JWT token and inject user payload
function verifyToken(roleRequired) {
  return (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Extract bearer token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied: No token provided.'
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secure_jwt_token_secret_key_2026_oes');
      
      // Verify role if specific role is required
      if (roleRequired && decoded.role !== roleRequired) {
        return res.status(430).json({
          success: false,
          message: 'Access denied: Unauthorized role access.'
        });
      }

      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid token.'
      });
    }
  };
}

module.exports = {
  verifyToken
};
