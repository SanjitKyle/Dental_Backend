import * as invoiceService from '../services/index.js';
import { enrichInvoicesWithProfiles } from '../utils/enrichProfiles.js';

// 1. CREATE INVOICE
export const createInvoice = async (req, res, next) => {
    try {
        const clinicId = req.clinicId || req.body.clinicId;
        if (!clinicId) {
            return res.status(400).json({
                success: false,
                message: "Clinic ID is required",
                errors: [{ message: "No clinic association found" }]
            });
        }
        const clinicName = req.clinicName || req.body.clinicName || '';
        const invoiceData = {
            ...req.body,
            clinicId: String(clinicId),
            clinicName,
            createdBy: req.userId || req.body.createdBy
        };

        const newInvoice = await invoiceService.createInvoice(invoiceData);
        let enriched = newInvoice;
        try {
            enriched = await enrichInvoicesWithProfiles(newInvoice, req.headers.authorization);
        } catch (e) {
            // Non-blocking profile enrichment
        }

        res.status(201).json({
            success: true,
            message: 'Invoice created successfully',
            data: enriched
        });
    } catch (err) {
        next(err);
    }
};

// 2. GET ALL INVOICES
export const getAllInvoices = async (req, res, next) => {
    try {
        const {
            page: rawPage,
            limit: rawLimit,
            status,
            patientId,
            doctorId,
            startDate,
            endDate
        } = req.query;

        const page = Math.max(1, parseInt(rawPage, 10) || 1);
        const limit = Math.max(1, parseInt(rawLimit, 10) || 20);
        const skip = (page - 1) * limit;

        const query = {};
        if (status) query.status = status;
        if (patientId) query.patientId = patientId;
        if (doctorId) query.doctorId = doctorId;

        const clinicId = req.clinicId;
        if (req.role !== 'super_admin' || clinicId) {
            if (clinicId) {
                query.clinicId = String(clinicId);
            } else {
                query.clinicId = '__unauthorized_no_clinic__';
            }
        }

        if (startDate || endDate) {
            query.invoiceDate = {};
            if (startDate) query.invoiceDate.$gte = new Date(startDate);
            if (endDate) query.invoiceDate.$lte = new Date(endDate);
        }

        const { invoices, total } = await invoiceService.getInvoices({ query, skip, limit });
        let enrichedInvoices = invoices;
        try {
            enrichedInvoices = await enrichInvoicesWithProfiles(invoices, req.headers.authorization);
        } catch (e) {}

        const totalPages = Math.ceil(total / limit) || 1;

        res.status(200).json({
            success: true,
            message: 'Invoices fetched successfully',
            data: enrichedInvoices,
            meta: {
                page,
                limit,
                total,
                totalPages
            }
        });
    } catch (err) {
        next(err);
    }
};

// 3. GET INVOICE BY ID
export const getInvoiceById = async (req, res, next) => {
    try {
        const invoice = await invoiceService.getInvoiceById(req.params.id, req.clinicId, req.role);
        let enriched = invoice;
        try {
            enriched = await enrichInvoicesWithProfiles(invoice, req.headers.authorization);
        } catch (e) {}

        res.status(200).json({
            success: true,
            message: 'Invoice fetched successfully',
            data: enriched
        });
    } catch (err) {
        next(err);
    }
};

// 4. UPDATE INVOICE / MARK PAYMENT RECEIVED
export const updateInvoice = async (req, res, next) => {
    try {
        const updated = await invoiceService.updateInvoice(req.params.id, req.body, req.clinicId, req.role);
        let enriched = updated;
        try {
            enriched = await enrichInvoicesWithProfiles(updated, req.headers.authorization);
        } catch (e) {}

        res.status(200).json({
            success: true,
            message: 'Invoice updated successfully',
            data: enriched
        });
    } catch (err) {
        next(err);
    }
};

// 5. DELETE INVOICE
export const deleteInvoice = async (req, res, next) => {
    try {
        await invoiceService.deleteInvoice(req.params.id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Invoice voided successfully'
        });
    } catch (err) {
        next(err);
    }
};
