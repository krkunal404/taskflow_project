import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/**
 * Middleware to check express-validator results and return 400 on failure.
 */
export default function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(new AppError('Validation failed', 400, errors));
}
