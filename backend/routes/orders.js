import express from 'express';
import { 
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getOrdersByEmail,
  exportOrders
} from '../controllers/orderController.js';

import { adminOnly, protect } from '../middleware/auth.js';

const router = express.Router();

// Create new order (with automatic email confirmation)
router.post('/', createOrder);

// Get all orders (admin)
router.get('/', adminOnly, getOrders);

// Get order by ID
router.get('/:id', adminOnly, getOrderById);

// Update order status
router.put('/:id/status', adminOnly, updateOrderStatus);

// Get orders by email (user)
router.get('/by-email/:email', protect, (req, res, next) => (req.user.role === 'admin' || String(req.user.email || '').toLowerCase() === String(req.params.email || '').toLowerCase()) ? next() : res.status(403).json({ message: 'Not allowed' }), getOrdersByEmail);

// Export orders to Excel
router.get('/export/excel', adminOnly, exportOrders);

export default router;