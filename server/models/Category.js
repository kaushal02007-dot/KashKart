import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Category name is required'], unique: true, trim: true, maxlength: 40 },
    description: { type: String, default: '', maxlength: 200 },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);
export default mongoose.model('Category', categorySchema);
