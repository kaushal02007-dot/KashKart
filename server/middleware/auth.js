import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';

// Verifies the JWT and attaches the user to req.user
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new HttpError('Not authorized, token missing', 401);
  const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user) throw new HttpError('User no longer exists', 401);
  if (!user.isActive) throw new HttpError('Your account has been deactivated', 403);
  req.user = user;
  next();
});

// Role-based access control: admin only
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') return next(new HttpError('Admin access required', 403));
  next();
};
