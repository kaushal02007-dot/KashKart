import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'Description is required'], maxlength: 2000 },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be positive'] },
    discountPercentage: { type: Number, default: 0, min: 0, max: 90 },
    finalPrice: { type: Number, default: 0 }, // price after discount, computed on save
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Category is required'] },
    brand: { type: String, default: '', trim: true },
    images: [{ url: { type: String, required: true }, publicId: String }],
    stock: { type: Number, required: true, min: [0, 'Stock cannot be negative'], default: 0 },
    lowStockThreshold: { type: Number, default: 10, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    sold: { type: Number, default: 0 }, // popularity
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.pre('save', function (next) {
  this.finalPrice = Math.round(this.price * (1 - (this.discountPercentage || 0) / 100));
  next();
});

export default mongoose.model('Product', productSchema);
