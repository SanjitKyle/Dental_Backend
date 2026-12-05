import * as enquiryService from '../services/enquiry.service.js';
import jwt from 'jsonwebtoken';

const resolveClinicAndUser = (req) => {
    let userId = req.userId || null;
    let userName = req.user?.name || req.user?.fullName || req.user?.email || null;
    let clinicId = req.clinicId || req.body?.clinicId || req.body?.clinic_id || req.headers?.['x-clinic-id'] || req.query?.clinicId || null;
    let clinicName = req.clinicName || req.body?.clinicName || '';
    let role = req.role || null;

    if (req.headers?.authorization && req.headers.authorization.startsWith('Bearer ')) {
        try {
            const token = req.headers.authorization.split(' ')[1];
            const secret = process.env.SECRET_KEY || process.env.JWT_SECRET || 'HOSPITAL_MAN';
            const decoded = jwt.verify(token, secret);
            if (!clinicId) clinicId = decoded?.clinicId || decoded?.clinic_id || decoded?.clinic?._id || decoded?.clinic?.id || null;
            if (!userId) userId = decoded?._id || decoded?.id || decoded?.userId || null;
            if (!userName) userName = decoded?.name || decoded?.fullName || decoded?.email || null;
            if (!clinicName && decoded?.clinicName) clinicName = decoded.clinicName;
            if (!role && decoded?.role) role = decoded.role;
        } catch {}
    }

    return { userId, userName, clinicId, clinicName, role };
};

export const createEnquiry = async (req, res, next) => {
    try {
        const { userId, userName, clinicId, clinicName } = resolveClinicAndUser(req);
        const newEnquiry = await enquiryService.createEnquiry(req.body, userId, clinicId, clinicName, userName);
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
        const { clinicId, role } = resolveClinicAndUser(req);
        const tenantInfo = {
            clinicId,
            role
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
        const { clinicId, role } = resolveClinicAndUser(req);
        const enquiry = await enquiryService.getEnquiryById(id, clinicId, role);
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
        const { userId, userName, clinicId, role } = resolveClinicAndUser(req);
        const token = req.headers.authorization ? req.headers.authorization.split(' ')[1] : '';
        const updated = await enquiryService.updateEnquiry(id, req.body, userId, clinicId, role, token, userName);
        res.status(200).json({
            success: true,
            message: 'Enquiry updated successfully',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const updateInternalNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { userId, userName, clinicId, role } = resolveClinicAndUser(req);
        const updated = await enquiryService.updateInternalNote(id, req.body, userId, userName, clinicId, role);
        res.status(200).json({
            success: true,
            message: 'Internal note updated successfully',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const updateStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { userId, clinicId, role } = resolveClinicAndUser(req);
        const token = req.headers.authorization ? req.headers.authorization.split(' ')[1] : '';

        const updated = await enquiryService.updateStatus(id, req.body, userId, clinicId, role, token);
        res.status(200).json({
            success: true,
            message: `Successfully updated enquiry status/priority`,
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const updatePriority = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { priority } = req.body;
        const { userId, clinicId, role } = resolveClinicAndUser(req);

        const updated = await enquiryService.updateStatus(id, { priority }, userId, clinicId, role);
        res.status(200).json({
            success: true,
            message: `Successfully updated priority to ${priority}`,
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const convertEnquiry = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { userId, clinicId, role } = resolveClinicAndUser(req);
        const token = req.headers.authorization ? req.headers.authorization.split(' ')[1] : '';

        const updated = await enquiryService.convertEnquiry(id, req.body, userId, token, clinicId, role);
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
        const { clinicId, role } = resolveClinicAndUser(req);
        await enquiryService.deleteEnquiry(id, clinicId, role);
        res.status(200).json({
            success: true,
            message: 'Enquiry deleted successfully'
        });
    } catch (err) {
        next(err);
    }
};
