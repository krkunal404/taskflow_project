import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';

/**
 * Fail fast with 503 when MongoDB is not connected (avoids 10s Mongoose buffering timeouts).
 */
export default function requireDb(_req, _res, next) {
  if (process.env.NODE_ENV !== 'test' && mongoose.connection.readyState !== 1) {
    return next(
      new AppError(
        'Database is not connected. Add MONGO_URI to backend/.env and restart the backend.',
        503
      )
    );
  }
  return next();
}
