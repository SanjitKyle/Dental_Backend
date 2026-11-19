import express from 'express';
import * as skinController from '../controllers/skinChart.controller.js';
import authMiddleware, { requireDoctorOrAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: SkinCharts
 *   description: Dermatology Skin Treatment Map & Facial Mapping Chart
 */

router.get('/patient/:patientId', authMiddleware, skinController.getPatientChart);
router.post('/', authMiddleware, requireDoctorOrAdmin, skinController.createChart);
router.put('/patient/:patientId', authMiddleware, requireDoctorOrAdmin, skinController.updatePatientChart);
router.patch('/patient/:patientId/region/:regionId', authMiddleware, requireDoctorOrAdmin, skinController.updateRegion);
router.patch('/patient/:patientId/tooth/:toothNumber', authMiddleware, requireDoctorOrAdmin, skinController.updateRegion);
router.post('/patient/:patientId/procedure', authMiddleware, requireDoctorOrAdmin, skinController.addProcedure);
router.post('/patient/:patientId/region/:regionId/reset', authMiddleware, requireDoctorOrAdmin, skinController.resetRegion);
router.post('/patient/:patientId/tooth/:toothNumber/reset', authMiddleware, requireDoctorOrAdmin, skinController.resetRegion);
router.get('/patient/:patientId/history', authMiddleware, skinController.getHistory);

export default router;
