import { ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/api-error.js';

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to access this resource'));
    }

    next();
  };
};

export const requireDeveloper = requireRole(ROLES.DEVELOPER);
export const requireAdmin = requireRole(ROLES.ADMIN);
export const requireAdminOrEmployee = requireRole(ROLES.ADMIN, ROLES.EMPLOYEE);
