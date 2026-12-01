import multer from 'multer';
import HttpError from '../utils/HttpError.js';

export default multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) =>
    file.mimetype.startsWith('image/') ? cb(null, true) : cb(new HttpError('Only image files are allowed', 400)),
});
