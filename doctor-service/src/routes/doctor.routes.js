import express from 'express';
import * as DoctorController from '../controllers/doctor.controller.js';
import { Auth, requireAdmin } from '../middleware/index.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Doctors
 *   description: Doctor profile management API
 */

router.post('/', Auth, requireAdmin, DoctorController.createDoctor);
router.get('/', Auth, DoctorController.getAllDoctors);
router.get('/:id', Auth, DoctorController.getDoctorById);
router.put('/:id', Auth, requireAdmin, DoctorController.updateDoctor);
router.post('/:id', Auth, requireAdmin, DoctorController.updateDoctor);
router.delete('/:id', Auth, requireAdmin, DoctorController.deleteDoctor);
router.post('/delete/:id', Auth, requireAdmin, DoctorController.deleteDoctor);
router.get('/profile/:userId', Auth, DoctorController.getDoctorFullProfile);

export default router;
