import express from 'express';
import {
    createLabOrder,
    getAllLabOrders,
    getLabOrderById,
    updateLabOrder,
    updateLabOrderStatus,
    deleteLabOrder
} from '../controllers/labOrder.controller.js';
import authMiddleware, { requireLabPermission, requireAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: LabOrders
 *   description: Clinical Supply & Skincare Lab Formulation Orders Tracker
 */

router.post('/', authMiddleware, requireLabPermission, createLabOrder);
router.get('/', authMiddleware, requireLabPermission, getAllLabOrders);
router.get('/:id', authMiddleware, requireLabPermission, getLabOrderById);
router.patch('/:id/status', authMiddleware, requireLabPermission, updateLabOrderStatus);
router.put('/:id', authMiddleware, requireLabPermission, updateLabOrder);
router.delete('/:id', authMiddleware, requireAdmin, deleteLabOrder);

export default router;
