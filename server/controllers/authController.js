import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';
import generateToken from '../utils/generateToken.js';

const emailRx = /^\S+@\S+\.\S+$/;
const publicUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role, phone: u.phone, address: u.address, createdAt: u.createdAt,
});

// POST /api/auth/register  (role is always "customer"; admins are created by the seed script)
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !emailRx.test(email || '') || !password || password.length < 6)
    throw new HttpError('Name, a valid email and a password of at least 6 characters are required');
  if (await User.findOne({ email: email.toLowerCase() })) throw new HttpError('Email is already registered', 409);
  const user = await User.create({ name, email, password });
  res.status(201).json({ user: publicUser(user), token: generateToken(user._id) });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new HttpError('Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new HttpError('Invalid email or password', 401);
  if (!user.isActive) throw new HttpError('Your account has been deactivated', 403);
  res.json({ user: publicUser(user), token: generateToken(user._id) });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) }));

// PUT /api/auth/profile  (name, phone, address, optional password change)
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (name !== undefined) {
    if (!name.trim()) throw new HttpError('Name cannot be empty');
    user.name = name;
  }
  if (phone !== undefined) {
    if (phone && !/^\d{10}$/.test(phone)) throw new HttpError('Phone must be a 10 digit number');
    user.phone = phone;
  }
  if (address) user.address = { ...user.address.toObject(), ...address };
  if (newPassword) {
    if (newPassword.length < 6) throw new HttpError('New password must be at least 6 characters');
    if (!currentPassword || !(await user.matchPassword(currentPassword))) throw new HttpError('Current password is incorrect', 401);
    user.password = newPassword;
  }
  await user.save();
  res.json({ user: publicUser(user) });
});
