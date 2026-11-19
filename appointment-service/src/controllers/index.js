import * as AppointmentService from '../services/index.js';

export const createAppointment = async (req, res, next) => {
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
        const data = req.body;
        const finaldata = { 
            ...data, 
            created_by: userId, 
            clinicId: String(clinicId), 
            clinicName 
        };
        const created = await AppointmentService.createAppointment(finaldata);

        res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            data: created
        });
    } catch (err) {
        next(err);
    }
};

export const getAppointments = async (req, res, next) => {
    try {
        const role = req.role;
        const clinicId = req.clinicId;
        if (!clinicId && role !== 'super_admin') {
            return res.status(403).json({
                success: false,
                message: "No clinic association found in token",
                errors: [{ message: "Clinic access required" }]
            });
        }

        const { date, doctorId, patientId, status, visit_type, all, page: rawPage, limit: rawLimit } = req.query;

        const page = Math.max(1, parseInt(rawPage, 10) || 1);
        const limit = all === 'true' ? 1000 : Math.max(1, parseInt(rawLimit, 10) || 20);
        const skip = (page - 1) * limit;

        let query = {};
        if (role !== 'super_admin' || clinicId) {
            query.clinicId = String(clinicId);
        }

        if (date) query.date = date;
        if (doctorId) query.doctor = doctorId;
        if (patientId) query.patient = patientId;
        if (status) query.status = status;
        if (visit_type) query.visit_type = visit_type;

        const { appointments, total } = await AppointmentService.getAppointments({
            query,
            skip,
            limit
        });

        const totalPages = Math.ceil(total / limit) || 1;

        res.status(200).json({
            success: true,
            message: "Appointments fetched successfully",
            data: appointments,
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

export const getAppointmentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const appointment = await AppointmentService.getAppointmentById(id);
        
        if (appointment && req.clinicId && req.role !== 'super_admin' && appointment.clinicId && appointment.clinicId !== String(req.clinicId)) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: Cannot access appointment from another clinic",
                errors: [{ message: "Appointment belongs to another clinic tenant" }]
            });
        }

        res.status(200).json({
            success: true,
            message: "Appointment fetched successfully",
            data: appointment
        });
    } catch (err) {
        next(err);
    }
};

export const updateAppointment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existing = await AppointmentService.getAppointmentById(id);
        if (existing && req.clinicId && req.role !== 'super_admin' && existing.clinicId && existing.clinicId !== String(req.clinicId)) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: Cannot update appointment from another clinic",
                errors: [{ message: "Appointment belongs to another clinic tenant" }]
            });
        }

        const data = req.body;
        const updated = await AppointmentService.updateAppointment(id, data);

        res.status(200).json({
            success: true,
            message: "Appointment updated successfully",
            data: updated
        });
    } catch (err) {
        next(err);
    }
};

export const deleteAppointment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existing = await AppointmentService.getAppointmentById(id);
        if (existing && req.clinicId && req.role !== 'super_admin' && existing.clinicId && existing.clinicId !== String(req.clinicId)) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: Cannot cancel appointment from another clinic",
                errors: [{ message: "Appointment belongs to another clinic tenant" }]
            });
        }

        const cancellationReason = req.body.cancellationReason || 'Cancelled by user';
        await AppointmentService.deleteAppointment(id, cancellationReason);

        res.status(200).json({
            success: true,
            message: "Appointment cancelled successfully"
        });
    } catch (err) {
        next(err);
    }
};

export const getTodayStats = async (req, res, next) => {
    try {
        const clinicId = req.clinicId;
        const todayStr = new Date().toISOString().split('T')[0];
        const stats = await AppointmentService.getTodayStats(clinicId, todayStr);
        res.status(200).json({
            success: true,
            message: "Today's appointment stats fetched successfully",
            data: stats
        });
    } catch (err) {
        next(err);
    }
};
