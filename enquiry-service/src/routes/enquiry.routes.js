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
router.get('/delete/:id', authMiddleware, requireEnquiryPermission, deleteEnquiry);
router.post('/delete/:id', authMiddleware, requireEnquiryPermission, deleteEnquiry);
router.post('/update/:id', authMiddleware, requireEnquiryPermission, updateEnquiry);
router.get('/:id', authMiddleware, requireEnquiryPermission, getEnquiryById);
router.put('/:id', authMiddleware, requireEnquiryPermission, updateEnquiry);
router.post('/:id/update-status', authMiddleware, requireEnquiryPermission, updateStatus);
router.post('/:id/update-priority', authMiddleware, requireEnquiryPermission, updatePriority);
router.post('/:id/update-internal-note', authMiddleware, requireEnquiryPermission, updateInternalNote);
router.post('/:id/convert', authMiddleware, requireEnquiryPermission, convertEnquiry);

export default router;
