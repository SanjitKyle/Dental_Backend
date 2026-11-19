import express from 'express';
import { 
    createPatientProfile, 
    getPatientProfile, 
    updatePatientProfile, 
    getAllPatients, 
    DeletePatients,
    getPatientAlerts,
    updatePatientAlerts
} from '../controllers/patient.controller.js';
import authMiddleware, { requirePermission, requireAdmin } from '../middleware/index.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Patients
 *   description: Dermatology & Cosmetology Patient Records Management
 */

router.post('/', authMiddleware, requirePermission('CREATE_PATIENT'), createPatientProfile);
router.get('/', authMiddleware, getAllPatients);
router.get('/:id/alerts', authMiddleware, getPatientAlerts);
router.put('/:id/alerts', authMiddleware, updatePatientAlerts);
router.get('/:id', authMiddleware, getPatientProfile);
router.put('/:id', authMiddleware, requirePermission('EDIT_PATIENT'), updatePatientProfile);
router.post('/:id', authMiddleware, requirePermission('EDIT_PATIENT'), updatePatientProfile);
router.delete('/:id', authMiddleware, requireAdmin, DeletePatients);
router.post('/delete/:id', authMiddleware, requireAdmin, DeletePatients);

export default router;
