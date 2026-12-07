import express from 'express';
import * as medicalRepController from '../controllers/medicalRep.controller.js';
import authMiddleware, { requireMRPermission } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', requireMRPermission('VIEW_MR'), medicalRepController.listMedicalReps);
router.post('/', requireMRPermission('MANAGE_MR'), medicalRepController.createMedicalRep);
router.put('/:id', requireMRPermission('EDIT_MR'), medicalRepController.updateMedicalRep);
router.post('/delete/:id', requireMRPermission('DELETE_MR'), medicalRepController.deleteMedicalRep);

export default router;
