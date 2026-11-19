import express from 'express';
import { Auth, requireAppointmentPermission } from '../middleware/index.js';
import * as AppointmentController from '../controllers/index.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Appointments
 *   description: Clinical booking, slot management, and appointment statistics
 */

router.post("/", Auth, AppointmentController.createAppointment);
router.get("/", Auth, AppointmentController.getAppointments);
router.get("/stats/today", Auth, AppointmentController.getTodayStats);
router.get("/:id", Auth, AppointmentController.getAppointmentById);
router.put("/:id", Auth, requireAppointmentPermission, AppointmentController.updateAppointment);
router.post("/:id", Auth, requireAppointmentPermission, AppointmentController.updateAppointment);
router.delete("/:id", Auth, requireAppointmentPermission, AppointmentController.deleteAppointment);
router.post("/delete/:id", Auth, requireAppointmentPermission, AppointmentController.deleteAppointment);

export default router;
