import Product from '../models/Product.js';
import Category from '../models/Category.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';
import { uploadBuffer, destroyImage } from '../utils/cloudinary.js';

const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTS = {
  price_asc: { finalPrice: 1 }, price_desc: { finalPrice: -1 },
  popular: { sold: -1, numReviews: -1 }, rating: { rating: -1 }, newest: { createdAt: -1 },
};

// GET /api/products?search=&category=&minPrice=&maxPrice=&sort=&inStock=&featured=&page=&limit=
export const getProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, sort = 'newest', inStock, featured } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 12, 100);
  const filter = {};
  if (search?.trim()) {
    const rx = new RegExp(escapeRx(search.trim()), 'i');
    filter.$or = [{ name: rx }, { brand: rx }, { description: rx }];
  }
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.finalPrice = {};
    if (minPrice) filter.finalPrice.$gte = Number(minPrice);
    if (maxPrice) filter.finalPrice.$lte = Number(maxPrice);
  }
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (featured === 'true') filter.featured = true;

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name')
    .sort(SORTS[sort] || SORTS.newest)
    .skip((page - 1) * limit)
    .limit(limit);
  res.json({ products, page, pages: Math.ceil(total / limit), total });
});

// GET /api/products/:id
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name');
  if (!product) throw new HttpError('Product not found', 404);
  res.json(product);
});

const toBool = (v) => v === true || v === 'true';
const FIELDS = ['name', 'description', 'price', 'discountPercentage', 'category', 'brand', 'stock', 'lowStockThreshold'];

// Collects images from uploaded files (Cloudinary) and pasted URLs
const collectNewImages = async (req) => {
  const out = [];
  for (const f of req.files || []) out.push(await uploadBuffer(f.buffer));
  String(req.body.imageUrls || '').split(/[\n,]+/).map((u) => u.trim()).filter(Boolean).forEach((url) => out.push({ url }));
  return out;
};

// POST /api/products  (admin) - multipart/form-data
export const createProduct = asyncHandler(async (req, res) => {
  if (!(await Category.exists({ _id: req.body.category }))) throw new HttpError('Please choose a valid category');
  const images = await collectNewImages(req);
  if (!images.length) throw new HttpError('At least one product image is required');
  const data = {};
  FIELDS.forEach((f) => req.body[f] !== undefined && req.body[f] !== '' && (data[f] = req.body[f]));
  const product = await Product.create({ ...data, featured: toBool(req.body.featured), images });
  res.status(201).json(product);
});

// PUT /api/products/:id  (admin) - partial update; JSON or multipart
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError('Product not found', 404);
  FIELDS.forEach((f) => req.body[f] !== undefined && req.body[f] !== '' && (product[f] = req.body[f]));
  if (req.body.featured !== undefined) product.featured = toBool(req.body.featured);

  if (req.body.existingImages !== undefined || req.files?.length || req.body.imageUrls) {
    const keep = req.body.existingImages !== undefined ? JSON.parse(req.body.existingImages) : product.images.map((i) => i.toObject());
    const removed = product.images.filter((i) => !keep.some((k) => k.url === i.url));
    const fresh = await collectNewImages(req);
    const next = [...keep, ...fresh];
    if (!next.length) throw new HttpError('A product needs at least one image');
    await Promise.all(removed.map((i) => destroyImage(i.publicId)));
    product.images = next;
  }
  await product.save();
  res.json(product);
});

// DELETE /api/products/:id  (admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError('Product not found', 404);
  await Promise.all(product.images.map((i) => destroyImage(i.publicId)));
  await product.deleteOne();
  res.json({ message: 'Product deleted' });
});
