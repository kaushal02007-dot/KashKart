import Category from '../models/Category.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort('name').lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json(categories.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 })));
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;
  res.status(201).json(await Category.create({ name, description, image }));
});

export const updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new HttpError('Category not found', 404);
  ['name', 'description', 'image'].forEach((f) => req.body[f] !== undefined && (cat[f] = req.body[f]));
  await cat.save();
  res.json(cat);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new HttpError('Category not found', 404);
  if (await Product.exists({ category: cat._id })) throw new HttpError('Move or delete the products in this category first', 400);
  await cat.deleteOne();
  res.json({ message: 'Category deleted' });
});
