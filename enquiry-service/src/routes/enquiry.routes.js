import express from 'express';
import {
    createEnquiry,
    getEnquiries,
    getEnquiryById,
    updateEnquiry,
    updateStatus,
    convertEnquiry,
    deleteEnquiry
} from '../controllers/enquiry.controller.js';
import { authMiddleware, requireEnquiryPermission } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Enquiries
 *   description: Dermatology CRM Leads & Patient Inquiry Management
 */

router.post('/', createEnquiry);
router.get('/', authMiddleware, requireEnquiryPermission, getEnquiries);
router.get('/:id', authMiddleware, requireEnquiryPermission, getEnquiryById);
router.put('/:id', authMiddleware, requireEnquiryPermission, updateEnquiry);
router.patch('/:id/status', authMiddleware, requireEnquiryPermission, updateStatus);
router.post('/:id/convert', authMiddleware, requireEnquiryPermission, convertEnquiry);
router.delete('/:id', authMiddleware, requireEnquiryPermission, deleteEnquiry);

export default router;
