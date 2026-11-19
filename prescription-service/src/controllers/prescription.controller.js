import axios from 'axios';
import * as prescriptionService from '../services/prescription.service.js';

export const createPrescription = async (req, res, next) => {
    try {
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
        const { patientId, doctorId, followUpDate, followUpInstructions } = req.body;

        const prescriptionData = {
            ...req.body,
            clinicId: String(clinicId),
            clinicName
        };

        const prescription = await prescriptionService.createPrescription(prescriptionData, userId);

        if (followUpDate) {
            try {
                const token = req.headers.authorization ? req.headers.authorization.split(' ')[1] : '';
                const appointmentData = {
                    patient: patientId,
                    doctor: doctorId,
                    date: followUpDate,
                    status: 'Follow-up',
                    visit_type: 'Follow-up',
                    created_by: userId,
                    clinicId: String(clinicId),
                    clinicName,
                    reasonForVisit: followUpInstructions || 'Follow-up visit',
                };

                const appointmentServiceUrl = process.env.APPOINTMENT_SERVICE_URL || 'http://127.0.0.1:5004/api/appointments';
                await axios.post(appointmentServiceUrl, appointmentData, {
                    headers: { authorization: `Bearer ${token}` },
                    timeout: 3000
                });
            } catch (apptErr) {
                console.warn('Follow-up appointment auto-creation failed, but prescription was created:', apptErr.message);
            }
        }

        res.status(201).json({
            success: true,
            message: 'Prescription generated successfully',
            data: prescription
        });
    } catch (err) {
        next(err);
    }
};

export const getAllPrescriptions = async (req, res, next) => {
    try {
        const tenantInfo = {
            clinicId: req.clinicId || req.query.clinicId || null,
            userId: req.userId,
            role: req.role
        };
        const result = await prescriptionService.getAllPrescriptions(req.query, tenantInfo);
        res.status(200).json({
            success: true,
            message: 'Prescriptions fetched successfully',
            data: result.prescriptions,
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

export const getPrescriptionById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const prescription = await prescriptionService.getPrescriptionById(id);
        if (!prescription) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found',
                errors: [{ message: 'No prescription with provided ID' }]
            });
        }

        if (req.role !== 'super_admin' && req.clinicId && prescription.clinicId && String(prescription.clinicId) !== String(req.clinicId)) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: Cannot access prescription from another clinic',
                errors: [{ message: 'Prescription belongs to another clinic' }]
            });
        }

        res.status(200).json({
            success: true,
            message: 'Prescription details fetched successfully',
            data: prescription
        });
    } catch (err) {
        next(err);
    }
};

export const getPrescriptionByNumber = async (req, res, next) => {
    try {
        const { prescriptionNumber } = req.params;
        const prescription = await prescriptionService.getPrescriptionByNumber(prescriptionNumber);
        if (!prescription) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found with that number',
                errors: [{ message: 'No prescription found' }]
            });
        }

        if (req.role !== 'super_admin' && req.clinicId && prescription.clinicId && String(prescription.clinicId) !== String(req.clinicId)) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: Cannot access prescription from another clinic',
                errors: [{ message: 'Prescription belongs to another clinic' }]
            });
        }

        res.status(200).json({
            success: true,
            message: 'Prescription found by number',
            data: prescription
        });
    } catch (err) {
        next(err);
    }
};

export const getPrescriptionsByPatient = async (req, res, next) => {
    try {
        const { patientId } = req.params;
        const { status } = req.query;
        const filters = status ? { status } : {};
        if (req.clinicId && req.role !== 'super_admin') {
            filters.clinicId = String(req.clinicId);
        }
        const prescriptions = await prescriptionService.getPrescriptionsByPatient(patientId, filters);
        res.status(200).json({
            success: true,
            message: 'Patient prescription history fetched successfully',
            data: prescriptions
        });
    } catch (err) {
        next(err);
    }
};

export const getPrescriptionsByDoctor = async (req, res, next) => {
    try {
        const { doctorId } = req.params;
        const { status } = req.query;
        const filters = status ? { status } : {};
        if (req.clinicId && req.role !== 'super_admin') {
            filters.clinicId = String(req.clinicId);
        }
        const prescriptions = await prescriptionService.getPrescriptionsByDoctor(doctorId, filters);
        res.status(200).json({
            success: true,
            message: 'Doctor prescriptions fetched successfully',
            data: prescriptions
        });
    } catch (err) {
        next(err);
    }
};

export const getPrescriptionsByAppointment = async (req, res, next) => {
    try {
        const { appointmentId } = req.params;
        const prescriptions = await prescriptionService.getPrescriptionsByAppointment(appointmentId);
        res.status(200).json({
            success: true,
            message: 'Appointment prescriptions fetched successfully',
            data: prescriptions
        });
    } catch (err) {
        next(err);
    }
};

export const updatePrescription = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const existing = await prescriptionService.getPrescriptionById(id);
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found',
                errors: [{ message: 'Prescription not found' }]
            });
        }

        if (req.role !== 'super_admin' && req.clinicId && existing.clinicId && String(existing.clinicId) !== String(req.clinicId)) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: Cannot update prescription from another clinic',
                errors: [{ message: 'Prescription belongs to another clinic' }]
            });
        }

        const updated = await prescriptionService.updatePrescription(id, req.body, userId);
        res.status(200).json({
            success: true,
            message: 'Prescription updated successfully',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const updateStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.userId;

        const existing = await prescriptionService.getPrescriptionById(id);
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found',
                errors: [{ message: 'Prescription not found' }]
            });
        }

        if (req.role !== 'super_admin' && req.clinicId && existing.clinicId && String(existing.clinicId) !== String(req.clinicId)) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: Cannot update prescription from another clinic',
                errors: [{ message: 'Prescription belongs to another clinic' }]
            });
        }

        const updated = await prescriptionService.updatePrescriptionStatus(id, status, userId);
        res.status(200).json({
            success: true,
            message: `Prescription status updated to ${status}`,
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const deletePrescription = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existing = await prescriptionService.getPrescriptionById(id);
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found',
                errors: [{ message: 'Prescription not found' }]
            });
        }

        if (req.role !== 'super_admin' && req.clinicId && existing.clinicId && String(existing.clinicId) !== String(req.clinicId)) {
            return res.status(403).json({
                success: false,
                message: 'Forbidden: Cannot delete prescription from another clinic',
                errors: [{ message: 'Prescription belongs to another clinic' }]
            });
        }

        await prescriptionService.deletePrescription(id);
        res.status(200).json({
            success: true,
            message: 'Prescription deleted successfully'
        });
    } catch (err) {
        next(err);
    }
};

export const uploadAttachment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const userRole = req.role;
        const clinicId = req.clinicId;

        const updated = await prescriptionService.addAttachmentToPrescription(
            id,
            req.body,
            userId,
            userRole,
            clinicId
        );

        res.status(200).json({
            success: true,
            message: 'Prescription attachment uploaded successfully',
            data: updated
        });
    } catch (err) {
        next(err);
    }
};
