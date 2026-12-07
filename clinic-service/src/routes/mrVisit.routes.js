import express from 'express';
import * as mrVisitController from '../controllers/mrVisit.controller.js';
import authMiddleware, { requireMRPermission } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', requireMRPermission('VIEW_MR'), mrVisitController.listMRVisits);
router.post('/', requireMRPermission('MANAGE_MR'), mrVisitController.createMRVisit);
router.put('/:id', requireMRPermission('EDIT_MR'), mrVisitController.updateMRVisit);
router.post('/:id/update-status', requireMRPermission('EDIT_MR'), mrVisitController.updateMRVisitStatus);
router.post('/delete/:id', requireMRPermission('DELETE_MR'), mrVisitController.deleteMRVisit);

export default router;
