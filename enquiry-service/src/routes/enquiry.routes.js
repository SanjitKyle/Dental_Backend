import express from 'express';
import {
    createEnquiry,
    getEnquiries,
    getEnquiryById,
    updateEnquiry,
    updateStatus,
    updatePriority,
    updateInternalNote,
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
router.patch('/:id', authMiddleware, requireEnquiryPermission, updateEnquiry);
router.patch('/:id/status', authMiddleware, requireEnquiryPermission, updateStatus);
router.patch('/:id/priority', authMiddleware, requireEnquiryPermission, updatePriority);
router.patch('/:id/internal-note', authMiddleware, requireEnquiryPermission, updateInternalNote);
router.post('/:id/convert', authMiddleware, requireEnquiryPermission, convertEnquiry);
router.delete('/:id', authMiddleware, requireEnquiryPermission, deleteEnquiry);

export default router;
