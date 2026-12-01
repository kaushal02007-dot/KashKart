import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';

const respond = async (res, userId) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product', 'name images price finalPrice discountPercentage stock');
  const items = (cart?.items || []).filter((i) => i.product); // drop deleted products
  res.json({ items });
};
const validQty = (q) => {
  const n = Number(q);
  if (!Number.isInteger(n) || n < 1) throw new HttpError('Quantity must be a whole number of at least 1');
  return n;
};

export const getCart = asyncHandler(async (req, res) => respond(res, req.user._id));

// POST /api/cart {productId, quantity}
export const addToCart = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const qty = validQty(req.body.quantity ?? 1);
  if (!mongoose.isValidObjectId(productId)) throw new HttpError('Invalid product');
  const product = await Product.findById(productId);
  if (!product) throw new HttpError('Product not found', 404);
  let cart = (await Cart.findOne({ user: req.user._id })) || new Cart({ user: req.user._id, items: [] });
  const item = cart.items.find((i) => i.product.toString() === productId);
  const next = (item?.quantity || 0) + qty;
  if (next > product.stock) throw new HttpError(product.stock ? `Only ${product.stock} left in stock` : 'This product is out of stock');
  if (item) item.quantity = next;
  else cart.items.push({ product: productId, quantity: qty });
  await cart.save();
  await respond(res, req.user._id);
});

// PUT /api/cart/:productId {quantity}
export const updateCartItem = asyncHandler(async (req, res) => {
  const qty = validQty(req.body.quantity);
  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart?.items.find((i) => i.product.toString() === req.params.productId);
  if (!item) throw new HttpError('Item not in cart', 404);
  const product = await Product.findById(req.params.productId);
  if (!product) throw new HttpError('Product no longer available', 404);
  if (qty > product.stock) throw new HttpError(`Only ${product.stock} left in stock`);
  item.quantity = qty;
  await cart.save();
  await respond(res, req.user._id);
});

// DELETE /api/cart/:productId
export const removeCartItem = asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $pull: { items: { product: req.params.productId } } });
  await respond(res, req.user._id);
});

// DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });
  res.json({ items: [] });
});
