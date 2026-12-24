import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';

/**
 * Validate that a route parameter is a valid MongoDB ObjectId.
 * @param {string} [paramName='id']
 */
export default function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid ${paramName} format`, 400));
    }
    return next();
  };
}
