import jwt from 'jsonwebtoken';

const JWT_ALGORITHM = 'HS256';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }
  return secret;
}

/**
 * Sign a JWT access token for a user ID.
 * @param {string} userId
 * @returns {string}
 */
export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, getJwtSecret(), {
    algorithm: JWT_ALGORITHM,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * Verify a JWT access token with fixed HS256 algorithm.
 * @param {string} token
 * @returns {{ sub: string, iat: number, exp: number }}
 */
export function verifyToken(token) {
  const decoded = jwt.verify(token, getJwtSecret(), {
    algorithms: [JWT_ALGORITHM],
  });

  if (!decoded || typeof decoded !== 'object' || typeof decoded.sub !== 'string' || !decoded.sub) {
    throw new Error('Invalid token payload');
  }

  return decoded;
}
