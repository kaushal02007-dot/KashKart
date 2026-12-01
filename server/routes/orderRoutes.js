import { Router } from 'express';
import { createOrder, getMyOrders, getOrder, getAllOrders, updateOrderStatus, downloadInvoice } from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';
const r = Router();
r.use(protect);
r.post('/', createOrder);
r.get('/my-orders', getMyOrders); // must stay above '/:id'
r.get('/', adminOnly, getAllOrders);
r.get('/:id/invoice', downloadInvoice);
r.get('/:id', getOrder);
r.put('/:id/status', updateOrderStatus);
export default r;
