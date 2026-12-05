import mongoose from 'mongoose';

export const ENQUIRY_ENTRY_TYPES = [
    'Manual',
    'Social Media',
    'Website',
    'Phone Call',
    'Walk-in',
    'Google Ad',
    'Referral',
    'Other'
];

export const ENQUIRY_SOURCES = [
    ...ENQUIRY_ENTRY_TYPES,
    'Instagram/Social'
];

const resolveEntryTypeFallback = (doc) => {
    if (doc.entryType && ENQUIRY_ENTRY_TYPES.includes(doc.entryType)) {
        return doc.entryType;
    }
    if (doc.source === 'Instagram/Social') {
        return 'Social Media';
    }
    if (doc.source && ENQUIRY_ENTRY_TYPES.includes(doc.source)) {
        return doc.source;
    }
    return 'Website';
};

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
        enum: ENQUIRY_SOURCES,
        default: 'Website'
    },
    entryType: {
        type: String,
        enum: ENQUIRY_ENTRY_TYPES,
        default: function () {
            return resolveEntryTypeFallback(this);
        },
        index: true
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
    internalNote: {
        type: String,
        default: '',
        trim: true
    },
    internalNoteUpdatedAt: {
        type: Date,
        default: null
    },
    internalNoteUpdatedBy: {
        type: String,
        default: '',
        trim: true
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
    timestamps: true,
    toJSON: {
        transform: (_doc, ret) => {
            ret.entryType = resolveEntryTypeFallback(ret);
            ret.internalNote = ret.internalNote || (ret.internal_notes ? String(ret.internal_notes).trim() : '');
            ret.internalNoteUpdatedAt = ret.internalNoteUpdatedAt ?? null;
            ret.internalNoteUpdatedBy = ret.internalNoteUpdatedBy ?? '';
            return ret;
        }
    },
    toObject: {
        transform: (_doc, ret) => {
            ret.entryType = resolveEntryTypeFallback(ret);
            ret.internalNote = ret.internalNote || (ret.internal_notes ? String(ret.internal_notes).trim() : '');
            ret.internalNoteUpdatedAt = ret.internalNoteUpdatedAt ?? null;
            ret.internalNoteUpdatedBy = ret.internalNoteUpdatedBy ?? '';
            return ret;
        }
    }
});

EnquirySchema.pre('validate', function () {
    if (!this.entryType) {
        this.entryType = resolveEntryTypeFallback(this);
    }
    if (this.internalNote && !this.internal_notes) {
        this.internal_notes = this.internalNote;
    } else if (this.internal_notes && !this.internalNote) {
        this.internalNote = this.internal_notes.trim();
    }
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
