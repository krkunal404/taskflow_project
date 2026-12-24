import crypto from 'node:crypto';
import { User } from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../utils/jwt.js';

function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, company } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new AppError('Email is already registered', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'manager',
    ...(typeof company === 'string' && company.trim() ? { company: company.trim() } : {}),
  });
  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    data: {
      user: user.toJSON(),
      token,
    },
  });
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user._id);

  res.status(200).json({
    success: true,
    data: {
      user: user.toJSON(),
      token,
    },
  });
});

/**
 * POST /api/auth/google
 * Verify a Google ID token and sign in or create a Project Owner account.
 */
export const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const googleClientId = process.env.GOOGLE_CLIENT_ID;

  if (!googleClientId) {
    throw new AppError(
      'Google OAuth is not configured on the server. Set GOOGLE_CLIENT_ID in backend/.env.',
      503
    );
  }

  const verifyResponse = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
  );
  if (!verifyResponse.ok) {
    throw new AppError('Invalid Google credential token', 401);
  }

  const payload = await verifyResponse.json();
  if (
    payload.aud !== googleClientId ||
    payload.email_verified !== 'true' ||
    !payload.email ||
    !payload.sub
  ) {
    throw new AppError('Google token verification failed', 401);
  }

  const normalizedEmail = payload.email.toLowerCase().trim();
  let user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    user = await User.create({
      name: payload.name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      authProvider: 'google',
      googleId: payload.sub,
      role: 'manager',
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    await user.save();
  }

  const token = signToken(user._id);

  res.status(200).json({
    success: true,
    data: {
      user: user.toJSON(),
      token,
    },
  });
});

/**
 * POST /api/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const email = req.body.email.toLowerCase().trim();
  const user = await User.findOne({ email });

  let resetToken;
  if (user) {
    resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = hashResetToken(resetToken);
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
  }

  const responsePayload = {
    success: true,
    message: 'If an account with that email exists, a password reset link has been generated.',
  };

  if (resetToken && process.env.NODE_ENV !== 'production') {
    responsePayload.data = { resetToken };
  }

  res.status(200).json(responsePayload);
});

/**
 * POST /api/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  const hashedToken = hashResetToken(token);

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Invalid or expired password reset token', 400);
  }

  user.password = newPassword;
  user.authProvider = 'local';
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now sign in.',
  });
});

/**
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});
