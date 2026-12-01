import { Router } from 'express';
import { getDashboard, getAnalytics, getCustomers, getCustomerOrders, updateCustomer } from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';
const r = Router();
r.use(protect, adminOnly); // every admin route is protected
r.get('/dashboard', getDashboard);
r.get('/analytics', getAnalytics);
r.get('/customers', getCustomers);
r.get('/customers/:id/orders', getCustomerOrders);
r.put('/customers/:id', updateCustomer);
export default r;
