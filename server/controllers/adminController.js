import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';

const lowStockFilter = { $expr: { $lte: ['$stock', '$lowStockThreshold'] } };

// GET /api/admin/dashboard
export const getDashboard = asyncHandler(async (req, res) => {
  const [revenueAgg, totalOrders, totalProducts, totalCustomers, recentOrders, lowStock, statusAgg] = await Promise.all([
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.find().populate('user', 'name email').sort('-createdAt').limit(6),
    Product.find(lowStockFilter).select('name images stock lowStockThreshold').sort('stock').limit(20),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  res.json({
    totalRevenue: revenueAgg[0]?.total || 0, totalOrders, totalProducts, totalCustomers, recentOrders, lowStock,
    statusCounts: statusAgg.map((s) => ({ status: s._id, count: s.count })),
  });
});

// GET /api/admin/analytics  - last 12 months of sales + top products
export const getAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const agg = await Order.aggregate([
    { $match: { status: { $ne: 'Cancelled' }, createdAt: { $gte: start } } },
    { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
  ]);
  const monthly = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const hit = agg.find((a) => a._id.y === d.getFullYear() && a._id.m === d.getMonth() + 1);
    monthly.push({ month: d.toLocaleString('en-US', { month: 'short', year: '2-digit' }), revenue: hit?.revenue || 0, orders: hit?.orders || 0 });
  }
  const topProducts = await Product.find().sort('-sold').limit(5).select('name sold');
  res.json({ monthly, topProducts });
});

// GET /api/admin/customers
export const getCustomers = asyncHandler(async (req, res) => {
  const customers = await User.find({ role: 'customer' }).sort('-createdAt').lean();
  const stats = await Order.aggregate([
    { $match: { status: { $ne: 'Cancelled' } } },
    { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: '$totalPrice' } } },
  ]);
  const map = Object.fromEntries(stats.map((s) => [String(s._id), s]));
  res.json(customers.map((c) => ({ ...c, orderCount: map[String(c._id)]?.orders || 0, totalSpent: map[String(c._id)]?.spent || 0 })));
});

// GET /api/admin/customers/:id/orders
export const getCustomerOrders = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.params.id }).sort('-createdAt'));
});

// PUT /api/admin/customers/:id  {isActive}
export const updateCustomer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== 'customer') throw new HttpError('Customer not found', 404);
  if (typeof req.body.isActive === 'boolean') user.isActive = req.body.isActive;
  await user.save();
  res.json({ _id: user._id, isActive: user.isActive });
});
