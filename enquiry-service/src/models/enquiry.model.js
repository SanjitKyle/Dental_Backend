import mongoose from 'mongoose';

const EnquirySchema = new mongoose.Schema({
    clinicId: {
        type: String,
        default: null,
        index: true
    },
    clinicName: {
        type: String,
        default: ''
    },
    name: {
        type: String,
        required: [true, 'Patient / lead name is required'],
        trim: true
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        index: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: ''
    },
    source: {
        type: String,
        enum: [
            'Website', 'Walk-in', 'Instagram/Social', 'Social Media', 'Referral', 'Phone Call', 'Google Ad', 'Other'
        ],
        default: 'Website'
    },
    priority: {
        type: String,
        enum: [
            'Low', 'Medium', 'High', 'Urgent',
            'low', 'medium', 'high', 'urgent',
            'LOW', 'MEDIUM', 'HIGH', 'URGENT'
        ],
        default: 'Medium',
        index: true
    },
    interestedService: {
        type: String,
        trim: true,
        default: 'General Consultation'
    },
    serviceRequested: {
        type: String,
        trim: true,
        default: 'General Consultation'
    },
    status: {
        type: String,
        enum: [
            'NEW', 'IN_PROGRESS', 'CONVERTED', 'LOST',
            'New', 'Contacted', 'Follow-up Needed', 'Appointment Booked', 'Converted', 'Lost', 'Closed'
        ],
        default: 'NEW',
        index: true
    },
    followUpDate: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },
    notes: {
        type: String,
        default: ''
    },
    message: {
        type: String,
        default: ''
    },
    internal_notes: {
        type: String,
        default: ''
    },
    convertedPatientId: {
        type: String,
        default: null
    },
    convertedAppointmentId: {
        type: String,
        default: null
    },
    assignedTo: {
        userId: { type: String, default: null },
        name: { type: String, default: null }
    },
    preferredDoctorId: {
        type: String,
        default: null
    },
    preferredDoctorName: {
        type: String,
        default: null
    },
    preferredDate: {
        type: String,
        default: null
    },
    preferredTime: {
        type: String,
        default: null
    },
    createdBy: {
        type: String,
        default: 'system'
    }
}, {
    timestamps: true
});

EnquirySchema.pre('validate', function () {
    if (this.interestedService && !this.serviceRequested) {
        this.serviceRequested = this.interestedService;
    } else if (this.serviceRequested && !this.interestedService) {
        this.interestedService = this.serviceRequested;
    }
    if (this.notes && !this.message) {
        this.message = this.notes;
    } else if (this.message && !this.notes) {
        this.notes = this.message;
    }
});

// Indexes
EnquirySchema.index({ clinicId: 1, createdAt: -1 });
EnquirySchema.index({ clinicId: 1, status: 1 });
EnquirySchema.index({ clinicId: 1, phone: 1 });

const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', EnquirySchema);
export default Enquiry;
