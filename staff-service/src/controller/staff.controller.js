import * as staffService from '../services/staff.service.js';

export const createStaff = async (req, res, next) => {
    try {
        const token = req.headers.authorization ? req.headers.authorization.split(" ")[1] : '';
        const userId = req.userId;
        const clinicId = req.clinicId || req.body.clinicId;
        if (!clinicId) {
            return res.status(400).json({
                success: false,
                message: "Clinic ID is required",
                errors: [{ message: "No clinic association found" }]
            });
        }
        const clinicName = req.clinicName || req.body.clinicName || '';
        const data = {
            ...req.body,
            name: req.body.name || req.body.fullName,
            phone: req.body.phone || req.body.phoneNumber,
            clinicId: String(clinicId),
            clinicName,
            createdBy: userId
        };
        const savedStaff = await staffService.createStaff(data, token);
        res.status(201).json({
            success: true,
            message: 'Staff member registered successfully',
            data: savedStaff
        });
    } catch (err) {
        next(err);
    }
};

export const getStaff = async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.max(1, parseInt(req.query.limit, 10) || 20);
        const skip = (page - 1) * limit;

        const clinicId = req.clinicId;
        const userId = req.userId;
        const role = req.role;

        const { staffMembers, total } = await staffService.getAllStaff({ 
            clinicId, 
            userId, 
            role, 
            limit, 
            skip
        });

        const totalPages = Math.ceil(total / limit) || 1;

        res.status(200).json({
            success: true,
            message: 'Staff members fetched successfully',
            data: staffMembers,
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

export const getStaffById = async (req, res, next) => {
    try {
        const staff = await staffService.getStaffById(req.params.id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Staff member details fetched successfully',
            data: staff
        });
    } catch (err) {
        next(err);
    }
};

export const updateStaff = async (req, res, next) => {
    try {
        const updateData = { ...req.body };
        if (updateData.name && !updateData.fullName) updateData.fullName = updateData.name;
        if (updateData.phone && !updateData.phoneNumber) updateData.phoneNumber = updateData.phone;

        const staff = await staffService.updateStaff(req.params.id, updateData, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Staff member updated successfully',
            data: staff
        });
    } catch (err) {
        next(err);
    }
};

export const deleteStaff = async (req, res, next) => {
    try {
        await staffService.updateStaff(req.params.id, { status: 'Inactive' }, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Staff account deactivated successfully'
        });
    } catch (err) {
        next(err);
    }
};
