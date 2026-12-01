import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';

const recalc = async (productId) => {
  const [s] = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);
  await Product.updateOne({ _id: productId }, { rating: s ? Math.round(s.avg * 10) / 10 : 0, numReviews: s?.n || 0 });
};

const findDeliveredOrder = (userId, productId) =>
  Order.findOne({ user: userId, status: 'Delivered', 'items.product': productId });

// POST /api/reviews {productId, rating, comment} - only for delivered purchases, once per product
export const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  if (!mongoose.isValidObjectId(productId)) throw new HttpError('Invalid product');
  const r = Number(rating);
  if (!(r >= 1 && r <= 5) || !comment?.trim()) throw new HttpError('A rating (1-5) and a comment are required');
  const order = await findDeliveredOrder(req.user._id, productId);
  if (!order) throw new HttpError('You can only review products from delivered orders', 403);
  if (await Review.exists({ user: req.user._id, product: productId })) throw new HttpError('You have already reviewed this product', 409);
  const review = await Review.create({ user: req.user._id, product: productId, order: order._id, rating: r, comment });
  await recalc(productId);
  res.status(201).json(review);
});

// GET /api/reviews/:productId
export const getReviews = asyncHandler(async (req, res) => {
  res.json(await Review.find({ product: req.params.productId }).populate('user', 'name').sort('-createdAt'));
});

// GET /api/reviews/:productId/eligibility
export const getEligibility = asyncHandler(async (req, res) => {
  if (await Review.exists({ user: req.user._id, product: req.params.productId })) return res.json({ canReview: false, reason: 'reviewed' });
  const order = await findDeliveredOrder(req.user._id, req.params.productId);
  res.json({ canReview: !!order, reason: order ? '' : 'not_purchased' });
});
