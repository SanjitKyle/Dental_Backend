import * as patientService from '../services/patient.service.js';

export const createPatientProfile = async (req, res, next) => {
    try {
        const patientData = req.body;
        const created_by = req.userId;
        const clinicId = req.clinicId || req.body.clinicId;
        if (!clinicId) {
            return res.status(400).json({
                success: false,
                message: "Clinic ID is required",
                errors: [{ message: "No clinic association found" }]
            });
        }
        const clinicName = req.clinicName || req.body.clinicName || '';

        const newPatient = await patientService.createProfile({ 
            ...patientData, 
            clinicId: String(clinicId), 
            clinicName, 
            created_by 
        });
        res.status(201).json({
            success: true,
            message: 'Patient registered successfully',
            data: newPatient
        });
    } catch (err) {
        next(err);
    }
};

export const getPatientProfile = async (req, res, next) => {
    try {
        const id = req.params.id;
        const patient = await patientService.getProfile(id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Patient profile fetched successfully',
            data: patient
        });
    } catch (err) {
        next(err);
    }
};

export const updatePatientProfile = async (req, res, next) => {
    try {
        const id = req.params.id;
        const updateData = req.body;

        const updatedPatient = await patientService.updateProfile(id, updateData, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Patient profile updated successfully',
            data: updatedPatient
        });
    } catch (err) {
        next(err);
    }
};

export const getAllPatients = async (req, res, next) => {
    try {
        const role = req.role;
        const clinicId = role === 'super_admin'
            ? (req.query.clinicId || req.clinicId || null)
            : req.clinicId;
        if (!clinicId && role !== 'super_admin') {
            return res.status(403).json({
                success: false,
                message: "No clinic association found in token",
                errors: [{ message: "Clinic access required" }]
            });
        }

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.max(1, parseInt(req.query.limit, 10) || 20);
        const skip = (page - 1) * limit;
        const search = req.query.search || null;
        const assigned_doctor_id = req.query.assigned_doctor_id || null;

        const { patients, total } = await patientService.getAllProfiles({ 
            clinicId, 
            role, 
            limit, 
            skip,
            search,
            assigned_doctor_id
        });

        const totalPages = Math.ceil(total / limit) || 1;

        res.status(200).json({
            success: true,
            message: 'Patients fetched successfully',
            data: patients,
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

export const DeletePatients = async (req, res, next) => {
    try {
        const id = req.params.id;
        await patientService.deletePatientById(id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Patient soft-deleted successfully'
        });
    } catch (err) {
        next(err);
    }
};

export const getPatientAlerts = async (req, res, next) => {
    try {
        const id = req.params.id;
        const alerts = await patientService.getAlerts(id, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Medical alerts fetched successfully',
            data: alerts
        });
    } catch (err) {
        next(err);
    }
};

export const updatePatientAlerts = async (req, res, next) => {
    try {
        const id = req.params.id;
        const alerts = req.body.medicalAlerts || req.body.alerts || req.body;
        const updated = await patientService.updateAlerts(id, alerts, req.clinicId, req.role);
        res.status(200).json({
            success: true,
            message: 'Medical alerts updated successfully',
            data: updated.medicalAlerts || updated.allergies || []
        });
    } catch (err) {
        next(err);
    }
};
