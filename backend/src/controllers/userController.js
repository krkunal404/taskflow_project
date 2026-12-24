import { User } from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * GET /api/users
 * List registered employees/team members (excluding password hashes).
 */
export const getUsers = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const companyFilter = req.user.company ? { company: req.user.company } : {};
  const filter = search
    ? {
        ...companyFilter,
        $or: [
          { name: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
          { email: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
        ],
      }
    : companyFilter;

  const users = await User.find(filter).sort({ name: 1 }).select('name email company role createdAt');

  res.status(200).json({
    success: true,
    data: { users },
  });
});

/**
 * POST /api/users
 * Add a new employee account without changing the caller's session.
 */
export const createEmployee = asyncHandler(async (req, res) => {
  if (req.user.role !== 'manager') {
    throw new AppError('Only managers can add employees to the company', 403);
  }

  const { name, email, password, role = 'employee' } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An employee with this email already exists', 409);
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    company: req.user.company || 'Default Workspace',
    role: role === 'manager' ? 'manager' : 'employee',
  });

  res.status(201).json({
    success: true,
    data: { user: user.toJSON() },
  });
});

/**
 * GET /api/users/profile
 */
export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

/**
 * PUT /api/users/profile
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (typeof name === 'string') {
    user.name = name;
  }

  if (typeof email === 'string') {
    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail !== user.email) {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        throw new AppError('Email is already in use', 409);
      }
      user.email = normalizedEmail;
    }
  }

  await user.save();

  res.status(200).json({
    success: true,
    data: {
      user: user.toJSON(),
    },
  });
});

/**
 * PUT /api/users/change-password
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 401);
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
});
