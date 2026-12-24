import { User } from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyToken } from '../utils/jwt.js';

function extractBearerToken(authHeader) {
  if (typeof authHeader !== 'string' || authHeader.length > 8192) {
    return null;
  }
  const match = /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(authHeader);
  return match ? match[1] : null;
}

/**
 * Protect routes by verifying the Bearer JWT and attaching req.user.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    throw new AppError('Authentication required', 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('Authentication required', 401);
  }

  req.user = user;
  next();
});
