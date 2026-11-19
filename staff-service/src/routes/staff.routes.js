import express from 'express';
import {
    createStaff,
    getStaff,
    getStaffById,
    updateStaff,
    deleteStaff
} from '../controller/staff.controller.js';
import AuthMiddleWare, { requireAdmin } from '../Authmiddlewear/middlewear.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Staff
 *   description: Clinic Staff & Granular RBAC Permission Roster
 */

router.post('/', AuthMiddleWare, requireAdmin, createStaff);
router.get('/', AuthMiddleWare, getStaff);
router.get('/:id', AuthMiddleWare, getStaffById);
router.put('/:id', AuthMiddleWare, requireAdmin, updateStaff);
router.delete('/:id', AuthMiddleWare, requireAdmin, deleteStaff);

export default router;
