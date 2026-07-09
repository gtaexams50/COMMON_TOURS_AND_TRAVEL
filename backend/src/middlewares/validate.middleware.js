import { ApiError } from '../utils/api-error.js';

export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      return next(ApiError.badRequest('Validation failed', errors));
    }
    req[source === 'body' ? 'validatedBody' : 'validatedQuery'] = result.data;
    next();
  };
};
