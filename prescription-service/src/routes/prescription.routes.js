import express from 'express';
import {
    createPrescription,
    getAllPrescriptions,
    getPrescriptionById,
    getPrescriptionByNumber,
    getPrescriptionsByPatient,
    getPrescriptionsByDoctor,
    getPrescriptionsByAppointment,
    updatePrescription,
    updateStatus,
    deletePrescription,
    uploadAttachment
} from '../controllers/prescription.controller.js';
import authMiddleware, { requireDoctorOrAdmin, requireStatusPermission } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Prescriptions
 *   description: Dermatology & Cosmetology Prescriptions and Formulations
 */

router.post('/', authMiddleware, requireDoctorOrAdmin, createPrescription);
router.get('/', authMiddleware, getAllPrescriptions);
router.get('/patient/:patientId', authMiddleware, getPrescriptionsByPatient);
router.get('/doctor/:doctorId', authMiddleware, getPrescriptionsByDoctor);
router.get('/appointment/:appointmentId', authMiddleware, getPrescriptionsByAppointment);
router.get('/number/:prescriptionNumber', authMiddleware, getPrescriptionByNumber);
router.get('/:id', authMiddleware, getPrescriptionById);
router.put('/:id', authMiddleware, requireDoctorOrAdmin, updatePrescription);
router.patch('/:id/status', authMiddleware, requireStatusPermission, updateStatus);
router.delete('/:id', authMiddleware, requireDoctorOrAdmin, deletePrescription);
router.post('/:id/attachments', authMiddleware, uploadAttachment);

export default router;
