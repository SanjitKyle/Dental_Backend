import * as enquiryService from '../services/enquiry.service.js';

export const createEnquiry = async (req, res, next) => {
    try {
        const userId = req.userId || null;
        const clinicId = req.clinicId || req.body.clinicId || null;
        const clinicName = req.clinicName || req.body.clinicName || '';

        const newEnquiry = await enquiryService.createEnquiry(req.body, userId, clinicId, clinicName);
        res.status(201).json({
            success: true,
            message: 'Enquiry submitted successfully',
            data: newEnquiry
        });
    } catch (err) {
        next(err);
    }
};

export const getEnquiries = async (req, res, next) => {
    try {
        const tenantInfo = {
            clinicId: req.clinicId,
            role: req.role
        };
        const result = await enquiryService.getEnquiries(req.query, tenantInfo);
        res.status(200).json({
            success: true,
            message: 'Enquiries fetched successfully',
            data: result.enquiries,
            meta: {
                page: result.page,
                limit: result.limit,
                total: result.total,
                totalPages: result.totalPages
            }
        });
    } catch (err) {
        next(err);
    }
};

export const getEnquiryById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const enquiry = await enquiryService.getEnquiryById(id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Enquiry details fetched successfully',
            data: enquiry
        });
    } catch (err) {
        next(err);
    }
};

export const updateEnquiry = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const updated = await enquiryService.updateEnquiry(id, req.body, userId, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Enquiry updated successfully',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const updateStatus = async (req, res, next) => {
    try {
        const userId = req.userId;
        const { status } = req.body;
        const { id } = req.params;

        const updated = await enquiryService.updateStatus(id, status, userId, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: `Successfully updated status of enquiry to ${status}`,
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const convertEnquiry = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const token = req.headers.authorization ? req.headers.authorization.split(' ')[1] : '';

        const updated = await enquiryService.convertEnquiry(id, req.body, userId, token, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Enquiry marked as CONVERTED and patient profile initialized',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const deleteEnquiry = async (req, res, next) => {
    try {
        const { id } = req.params;
        await enquiryService.deleteEnquiry(id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Enquiry deleted successfully'
        });
    } catch (err) {
        next(err);
    }
};
