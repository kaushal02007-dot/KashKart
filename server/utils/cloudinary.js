import { v2 as cloudinary } from 'cloudinary';
import HttpError from './HttpError.js';

const configured = () => !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
if (configured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    if (!configured()) return reject(new HttpError('Cloudinary is not configured. Set CLOUDINARY_* env vars or paste image URLs instead.', 400));
    const stream = cloudinary.uploader.upload_stream({ folder: 'kashkart' }, (err, r) =>
      err ? reject(err) : resolve({ url: r.secure_url, publicId: r.public_id })
    );
    stream.end(buffer);
  });

export const destroyImage = async (publicId) => {
  if (publicId && configured()) await cloudinary.uploader.destroy(publicId).catch(() => {});
};
