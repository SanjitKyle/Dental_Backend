import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
    clinicId: {
        type: String,
        required: [true, "Clinic ID is required"],
        index: true
    },
    clinicName: {
        type: String,
        default: ''
    },
    patient: {
        type: String,
        required: [true, "Patient ID is required"],
        index: true
    },
    doctor: {
        type: String,
        required: [true, "Doctor ID is required"],
        index: true
    },
    date: {
        type: String, // YYYY-MM-DD
        required: [true, "Appointment date is required (YYYY-MM-DD)"],
        index: true
    },
    start_time: {
        type: String, // HH:mm
        required: [true, "Start time is required (HH:mm)"]
    },
    end_time: {
        type: String, // HH:mm
        default: ''
    },
    service: {
        type: String,
        default: 'General Consultation'
    },
    visit_type: {
        type: String,
        enum: ['First Visit', 'Follow-up', 'Procedure', 'Routine', 'Consultation', 'Routine Checkup', 'Emergency', 'Telehealth/Online'],
        default: 'First Visit'
    },
    reasonForVisit: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'No Show', 'Rescheduled', 'Follow-up'],
        default: 'Scheduled',
        index: true
    },
    cancellationReason: {
        type: String,
        default: ''
    },
    created_by: {
        type: String,
        default: ''
    }
}, { timestamps: true });

// Compound indexes
appointmentSchema.index({ clinicId: 1, createdAt: -1 });
appointmentSchema.index({ clinicId: 1, date: 1, doctor: 1, status: 1 });
appointmentSchema.index({ clinicId: 1, patient: 1 });

export const appointMent = mongoose.models.appointMent || mongoose.model("appointMent", appointmentSchema);
export default appointMent;
