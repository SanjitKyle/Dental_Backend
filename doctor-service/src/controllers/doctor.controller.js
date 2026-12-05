import * as DoctorService from '../services/doctor.service.js';

export const createDoctor = async (req, res, next) => {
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
        const doctorData = { ...req.body, clinicId: String(clinicId), clinicName };
        const newDoctor = await DoctorService.createDoctor(doctorData);
        res.status(201).json({
            success: true,
            message: "Doctor profile created successfully",
            data: newDoctor
        });
    } catch (err) {
        next(err);
    }
};

export const getAllDoctors = async (req, res, next) => {
    try {
        const { page: rawPage, limit: rawLimit, status, search, ...filterQuery } = req.query;
        const page = Math.max(1, parseInt(rawPage, 10) || 1);
        const limit = Math.max(1, parseInt(rawLimit, 10) || 20);
        const skip = (page - 1) * limit;

        const clinicId = req.role === 'super_admin'
            ? (req.query.clinicId || req.clinicId || null)
            : req.clinicId;
        if (!clinicId && req.role !== 'super_admin') {
            return res.status(403).json({
                success: false,
                message: "No clinic association found in token",
                errors: [{ message: "Clinic access required" }]
            });
        }

        let query = {};
        if (req.role !== 'super_admin' || clinicId) {
            query.clinicId = String(clinicId);
        }

        if (status) {
            query.status = status;
        }

        if (search) {
            const regex = new RegExp(search.trim(), 'i');
            query.$or = [
                { full_name: regex },
                { specialization: regex },
                { phone: regex },
                { email: regex }
            ];
        }

        const { doctors, total } = await DoctorService.getAllDoctors({ query, limit, skip });
        const totalPages = Math.ceil(total / limit) || 1;

        res.status(200).json({
            success: true,
            message: "Doctors fetched successfully",
            data: doctors,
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

export const getDoctorById = async (req, res, next) => {
    try {
        const doctor = await DoctorService.getDoctorById(req.params.id);
        if (doctor && req.clinicId && req.role !== 'super_admin') {
            if (doctor.clinicId && String(doctor.clinicId) !== String(req.clinicId)) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied to doctor from another clinic",
                    errors: [{ message: "Doctor belongs to another clinic tenant" }]
                });
            }
        }
        res.status(200).json({
            success: true,
            message: "Doctor details fetched successfully",
            data: doctor
        });
    } catch (err) {
        next(err);
    }
};

export const getDoctorFullProfile = async (req, res, next) => {
    try {
        const fullProfile = await DoctorService.getDoctorFullProfile(req.params.userId);
        res.status(200).json({
            success: true,
            message: "Doctor full profile fetched successfully",
            data: fullProfile
        });
    } catch (err) {
        next(err);
    }
};

export const updateDoctor = async (req, res, next) => {
    try {
        const updatedDoctor = await DoctorService.updateDoctor(req.params.id, req.body, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: "Doctor updated successfully",
            data: updatedDoctor
        });
    } catch (err) {
        next(err);
    }
};

export const deleteDoctor = async (req, res, next) => {
    try {
        // Soft deactivate or archive
        await DoctorService.updateDoctor(req.params.id, { status: 'Inactive' }, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: "Doctor deactivated successfully"
        });
    } catch (err) {
        next(err);
    }
};
