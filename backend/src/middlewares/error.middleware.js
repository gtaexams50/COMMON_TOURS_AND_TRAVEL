import { ApiError } from '../utils/api-error.js';
import { sendError } from '../utils/api-response.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { logger } from '../utils/logger.js';

export const notFoundHandler = (req, res) => {
  return sendError(res, {
    statusCode: HTTP_STATUS.NOT_FOUND,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof ApiError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  if (err.name === 'ValidationError') {
    return sendError(res, {
      statusCode: HTTP_STATUS.BAD_REQUEST,
      message: 'Validation error',
      errors: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    });
  }

  if (err.code === 11000) {
    return sendError(res, {
      statusCode: HTTP_STATUS.CONFLICT,
      message: 'Duplicate field value entered',
    });
  }

  logger.error(err.message, err.stack);
  return sendError(res, {
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
};
