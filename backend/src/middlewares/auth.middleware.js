import { ApiError } from '../utils/api-error.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { userRepository } from '../repositories/user.repository.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      throw ApiError.unauthorized('Authentication required');
    }

    const decoded = verifyAccessToken(token);
    const user = await userRepository.findById(decoded.userId);

    if (!user || !user.isActive) {
      throw ApiError.unauthorized('Invalid or inactive account');
    }

    req.user = user.toSafeObject();
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('Access token expired'));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(ApiError.unauthorized('Invalid access token'));
    }
    next(error);
  }
};

export const optionalAuthenticate = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;
    if (!token) return next();

    const decoded = verifyAccessToken(token);
    const user = await userRepository.findById(decoded.userId);
    if (user && user.isActive) {
      req.user = user.toSafeObject();
    }
    next();
  } catch {
    next();
  }
};
