import { Router } from 'express';
import { createReview, getReviews, getEligibility } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
const r = Router();
r.post('/', protect, createReview);
r.get('/:productId/eligibility', protect, getEligibility);
r.get('/:productId', getReviews);
export default r;
