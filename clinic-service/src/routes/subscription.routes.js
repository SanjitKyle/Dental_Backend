import express from 'express';
import * as subController from '../controllers/subscription.controller.js';
import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/plans', subController.getPlans);
router.get('/current', subController.getCurrentSubscription);
router.post('/create-order', subController.createOrder);
router.post('/verify', subController.verifyPayment);
router.post('/cancel', subController.cancelSubscription);
router.get('/invoices', subController.getInvoices);

export default router;
