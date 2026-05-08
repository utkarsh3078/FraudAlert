const User = require('../models/User');
const authService = require('../services/auth.service');
const AppError = require('../utils/AppError');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authorization token is required', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = authService.verifyToken(token);
    const user = await User.findById(decoded.sub).select('-password');

    if (!user) {
      throw new AppError('Authenticated user not found', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError'
      ? new AppError('Invalid or expired token', 401)
      : error);
  }
};

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication is required', 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError('You are not authorized to access this resource', 403));
  }

  return next();
};

module.exports = {
  authenticate,
  authorizeRoles
};
