import { appointMent } from "../models/index.js";

export const createAppointment = async (data) => {
    return await appointMent.create(data);
};

export const getAppointments = async ({ query = {}, skip = 0, limit = 20 }) => {
    const [appointments, total] = await Promise.all([
        appointMent.find(query).sort({ date: 1, start_time: 1 }).skip(skip).limit(limit),
        appointMent.countDocuments(query)
    ]);
    return { appointments, total };
};

export const getAppointmentById = async (id) => {
    return await appointMent.findById(id);
};

export const updateAppointment = async (id, data) => {
    return await appointMent.findByIdAndUpdate(
        id, 
        { $set: data }, 
        { new: true, runValidators: true }
    );
};

export const deleteAppointment = async (id, cancellationReason = '') => {
    // Soft cancel
    return await appointMent.findByIdAndUpdate(
        id,
        { $set: { status: 'Cancelled', cancellationReason: cancellationReason || 'Cancelled by user/staff' } },
        { new: true }
    );
};

export const getTodayStats = async (clinicId, dateStr) => {
    const query = { date: dateStr };
    if (clinicId) query.clinicId = String(clinicId);

    const [total, scheduled, completed, cancelled, pending] = await Promise.all([
        appointMent.countDocuments(query),
        appointMent.countDocuments({ ...query, status: 'Scheduled' }),
        appointMent.countDocuments({ ...query, status: 'Completed' }),
        appointMent.countDocuments({ ...query, status: 'Cancelled' }),
        appointMent.countDocuments({ ...query, status: { $in: ['Scheduled', 'Confirmed', 'Rescheduled'] } })
    ]);

    return {
        date: dateStr,
        total,
        scheduled,
        completed,
        cancelled,
        pending
    };
};
