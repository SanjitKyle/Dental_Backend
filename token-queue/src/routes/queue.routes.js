import express from 'express';
import * as queueController from '../controllers/queue.controller.js';
import authMiddleware, { requireQueuePermission } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Queue
 *   description: Clinic Token & Live Queue Management
 */

router.post('/issue', authMiddleware, requireQueuePermission, queueController.issueToken);
router.post('/walk-in', queueController.issueToken);
router.get('/live/:doctorId', authMiddleware, queueController.getLiveQueue);
router.patch('/:id/status', authMiddleware, requireQueuePermission, queueController.updateStatus);
router.get('/', authMiddleware, requireQueuePermission, queueController.listTokens);

export default router;
