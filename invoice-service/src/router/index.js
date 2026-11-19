import express from 'express';
import {
    createInvoice,
    getAllInvoices,
    getInvoiceById,
    updateInvoice,
    deleteInvoice
} from '../controller/index.js';
import AuthMiddleWare, { requireBillingPermission, requireAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Invoices
 *   description: Billing, GST itemized invoicing, and payment receipts
 */

router.post('/', AuthMiddleWare, requireBillingPermission, createInvoice);
router.get('/', AuthMiddleWare, getAllInvoices);
router.get('/:id', AuthMiddleWare, getInvoiceById);
router.put('/:id', AuthMiddleWare, requireBillingPermission, updateInvoice);
router.patch('/:id', AuthMiddleWare, requireBillingPermission, updateInvoice);
router.delete('/:id', AuthMiddleWare, requireAdmin, deleteInvoice);

export default router;
