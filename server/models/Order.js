import mongoose from 'mongoose';

export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: { type: String, required: true },
        image: String,
        price: { type: Number, required: true, min: 0 }, // unit price at time of purchase
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    shippingAddress: {
      fullName: { type: String, required: true }, phone: { type: String, required: true },
      street: { type: String, required: true }, city: { type: String, required: true },
      state: { type: String, required: true }, pincode: { type: String, required: true },
    },
    paymentMethod: { type: String, enum: ['COD', 'Card', 'UPI'], default: 'COD' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Refunded'], default: 'Pending' },
    itemsPrice: { type: Number, required: true, min: 0 },
    shippingPrice: { type: Number, required: true, min: 0 },
    taxPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ORDER_STATUSES, default: 'Pending' },
    statusHistory: [{ status: String, date: { type: Date, default: Date.now } }],
    deliveredAt: Date,
  },
  { timestamps: true }
);
export default mongoose.model('Order', orderSchema);
