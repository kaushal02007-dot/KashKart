import mongoose from 'mongoose';
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';

const respond = async (res, userId) => {
  const w = await Wishlist.findOne({ user: userId }).populate({ path: 'products', populate: { path: 'category', select: 'name' } });
  res.json({ products: (w?.products || []).filter(Boolean) });
};

export const getWishlist = asyncHandler(async (req, res) => respond(res, req.user._id));

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!mongoose.isValidObjectId(productId) || !(await Product.exists({ _id: productId }))) throw new HttpError('Product not found', 404);
  await Wishlist.updateOne({ user: req.user._id }, { $addToSet: { products: productId } }, { upsert: true });
  await respond(res, req.user._id);
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  await Wishlist.updateOne({ user: req.user._id }, { $pull: { products: req.params.productId } });
  await respond(res, req.user._id);
});
