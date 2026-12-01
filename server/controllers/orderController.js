import PDFDocument from 'pdfkit';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import HttpError from '../utils/HttpError.js';

const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_FEE = 49;
const TAX_RATE = 0.05; // 5% GST

const restoreStock = (items) =>
  Promise.all(items.map((i) => Product.updateOne({ _id: i.product?._id || i.product }, { $inc: { stock: i.quantity, sold: -i.quantity } })));

// POST /api/orders  - items come from the user's server-side cart; ALL prices are computed here
export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress: a, paymentMethod = 'COD' } = req.body;
  const required = ['fullName', 'phone', 'street', 'city', 'state', 'pincode'];
  if (!a || required.some((k) => !String(a[k] || '').trim())) throw new HttpError('Complete shipping details are required');
  if (!/^\d{10}$/.test(a.phone)) throw new HttpError('Phone must be a 10 digit number');
  if (!/^\d{6}$/.test(a.pincode)) throw new HttpError('Pincode must be 6 digits');
  if (!['COD', 'Card', 'UPI'].includes(paymentMethod)) throw new HttpError('Invalid payment method');

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  const lines = (cart?.items || []).filter((i) => i.product);
  if (!lines.length) throw new HttpError('Your cart is empty');

  // Reserve stock atomically; roll back if anything fails
  const reserved = [];
  try {
    for (const l of lines) {
      const p = await Product.findOneAndUpdate(
        { _id: l.product._id, stock: { $gte: l.quantity } },
        { $inc: { stock: -l.quantity, sold: l.quantity } }
      );
      if (!p) throw new HttpError(`Insufficient stock for "${l.product.name}"`);
      reserved.push(l);
    }
    const items = lines.map((l) => ({
      product: l.product._id, name: l.product.name, image: l.product.images[0]?.url, price: l.product.finalPrice, quantity: l.quantity,
    }));
    const itemsPrice = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingPrice = itemsPrice >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
    const taxPrice = Math.round(itemsPrice * TAX_RATE);
    const order = await Order.create({
      user: req.user._id, items, shippingAddress: a, paymentMethod,
      paymentStatus: 'Pending', itemsPrice, shippingPrice, taxPrice, totalPrice: itemsPrice + shippingPrice + taxPrice,
      statusHistory: [{ status: 'Pending' }],
    });
    cart.items = [];
    await cart.save();

    // Low-stock alert (visible to admins on the dashboard / inventory page)
    for (const l of reserved) {
      const fresh = await Product.findById(l.product._id).select('name stock lowStockThreshold');
      if (fresh.stock <= fresh.lowStockThreshold) console.warn(`LOW STOCK: ${fresh.name} has ${fresh.stock} left`);
    }
    res.status(201).json(order);
  } catch (err) {
    await restoreStock(reserved);
    throw err;
  }
});

export const getMyOrders = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort('-createdAt'));
});

const loadOrderFor = async (req) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new HttpError('Order not found', 404);
  const ownerId = order.user._id.toString();
  if (req.user.role !== 'admin' && ownerId !== req.user._id.toString()) throw new HttpError('Not authorized to view this order', 403);
  return order;
};

export const getOrder = asyncHandler(async (req, res) => res.json(await loadOrderFor(req)));

// GET /api/orders (admin)  ?status=&page=&limit=
export const getAllOrders = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const filter = ORDER_STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter).populate('user', 'name email').sort('-createdAt').skip((page - 1) * limit).limit(limit);
  res.json({ orders, page, pages: Math.ceil(total / limit), total });
});

// PUT /api/orders/:id/status  - admin: any forward status / cancel; customer: cancel before shipping
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) throw new HttpError('Invalid status');
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError('Order not found', 404);
  const isAdmin = req.user.role === 'admin';
  if (!isAdmin) {
    if (order.user.toString() !== req.user._id.toString()) throw new HttpError('Not authorized', 403);
    if (status !== 'Cancelled' || !['Pending', 'Processing'].includes(order.status))
      throw new HttpError('You can only cancel orders that have not shipped yet');
  }
  if (['Delivered', 'Cancelled'].includes(order.status)) throw new HttpError(`Order is already ${order.status.toLowerCase()}`);
  if (status === order.status) throw new HttpError('Order already has this status');

  if (status === 'Cancelled') {
    await restoreStock(order.items);
    if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';
  }
  if (status === 'Delivered') {
    order.deliveredAt = new Date();
    order.paymentStatus = 'Paid';
  }
  order.status = status;
  order.statusHistory.push({ status });
  await order.save();
  res.json(order);
});

// GET /api/orders/:id/invoice  -> PDF download
export const downloadInvoice = asyncHandler(async (req, res) => {
  const order = await loadOrderFor(req);
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice-${order._id}.pdf`);
  doc.pipe(res);
  const money = (n) => `Rs. ${n.toLocaleString('en-IN')}`;

  doc.fontSize(22).fillColor('#0f766e').text('KashKart', 50, 50);
  doc.fontSize(10).fillColor('#555').text('Tax Invoice', 50, 78);
  doc.fillColor('#000').fontSize(10)
    .text(`Invoice #: ${order._id.toString().slice(-8).toUpperCase()}`, 350, 50, { align: 'right' })
    .text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, { align: 'right' })
    .text(`Status: ${order.status}`, { align: 'right' })
    .text(`Payment: ${order.paymentMethod} (${order.paymentStatus})`, { align: 'right' });

  const a = order.shippingAddress;
  doc.moveDown(2).fontSize(11).text('Bill to', 50, 140).fontSize(10).fillColor('#333')
    .text(`${a.fullName}\n${a.street}\n${a.city}, ${a.state} - ${a.pincode}\nPhone: ${a.phone}`, 50, 156);

  let y = 240;
  doc.rect(50, y, 495, 22).fill('#f1f5f9').fillColor('#000').fontSize(10);
  doc.text('Item', 58, y + 6).text('Qty', 330, y + 6).text('Price', 385, y + 6).text('Total', 470, y + 6);
  y += 30;
  order.items.forEach((i) => {
    doc.text(i.name, 58, y, { width: 260 }).text(String(i.quantity), 330, y).text(money(i.price), 385, y).text(money(i.price * i.quantity), 470, y);
    y += 24;
    if (y > 720) { doc.addPage(); y = 50; }
  });
  y += 10;
  doc.moveTo(50, y).lineTo(545, y).strokeColor('#cbd5e1').stroke();
  y += 12;
  [['Subtotal', order.itemsPrice], ['Shipping', order.shippingPrice], ['GST (5%)', order.taxPrice]].forEach(([l, v]) => {
    doc.fontSize(10).text(l, 370, y).text(money(v), 470, y);
    y += 18;
  });
  doc.fontSize(12).fillColor('#0f766e').text('Total', 370, y + 4).text(money(order.totalPrice), 470, y + 4);
  doc.fontSize(9).fillColor('#777').text('Thank you for shopping with KashKart!', 50, 770, { align: 'center', width: 495 });
  doc.end();
});
