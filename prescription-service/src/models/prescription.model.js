import mongoose from 'mongoose';

const MedicationItemSchema = new mongoose.Schema({
    medicineName: {
        type: String,
        required: [true, 'Medicine name is required'],
        trim: true
    },
    genericName: {
        type: String,
        trim: true,
        default: ''
    },
    dosageForm: {
        type: String,
        default: 'Tablet' // 'Tablet', 'Capsule', 'Syrup', 'Gel', 'Ointment', 'Cream', 'Lotion', 'Serum', 'Drop', 'Injection', 'Other'
    },
    strength: {
        type: String,
        default: ''
    },
    dosage: {
        type: String,
        required: [true, 'Dosage is required'],
        default: '1 application'
    },
    frequency: {
        type: String,
        default: 'OD'
    },
    timing: {
        type: String,
        default: 'After Food'
    },
    duration: {
        value: { type: Number, default: 7 },
        unit: { type: String, default: 'Days' }
    },
    quantity: {
        type: Number,
        default: 1
    },
    route: {
        type: String,
        default: 'Topical' // 'Topical', 'Oral', etc.
    },
    instructions: {
        type: String,
        default: ''
    },
    isGenericSubstitutable: {
        type: Boolean,
        default: true
    }
}, { _id: true });

const PrescriptionSchema = new mongoose.Schema({
    clinicId: {
        type: String,
        required: [true, 'Clinic ID is required'],
        index: true
    },
    clinicName: {
        type: String,
        default: ''
    },
    prescriptionNumber: {
        type: String,
        unique: true,
        required: true,
        index: true
    },
    patientId: {
        type: String,
        required: [true, 'Patient ID is required'],
        index: true
    },
    doctorId: {
        type: String,
        required: [true, 'Doctor ID is required'],
        index: true
    },
    appointmentId: {
        type: String,
        default: null
    },
    vitals: {
        bloodPressure: { type: String, default: '' },
        pulse: { type: String, default: '' },
        weight: { type: String, default: '' }
    },
    vitalsSnapshot: {
        bloodPressure: { type: String, default: '' },
        pulseRate: { type: String, default: '' },
        weight: { type: String, default: '' }
    },
    diagnosis: {
        type: mongoose.Schema.Types.Mixed,
        default: ''
    },
    symptoms: {
        type: [String],
        default: []
    },
    medications: {
        type: [MedicationItemSchema],
        default: []
    },
    dietaryAdvice: {
        type: String,
        default: ''
    },
    generalAdvice: {
        type: String,
        default: ''
    },
    followUpDate: {
        type: Date,
        default: null
    },
    followUpInstructions: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['draft', 'active', 'dispensed', 'cancelled', 'expired'],
        default: 'active',
        index: true
    },
    patientAllergiesSnapshot: {
        type: [String],
        default: []
    },
    attachments: [{
        fileUrl: { type: String, required: true },
        fileName: { type: String, default: 'Prescription_Document' },
        fileType: { type: String, default: 'image/jpeg' },
        fileSize: { type: Number },
        uploadedByName: { type: String },
        uploadedAt: { type: Date, default: Date.now }
    }],
    createdBy: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

PrescriptionSchema.pre('validate', async function () {
    if (!this.prescriptionNumber) {
        const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const count = await mongoose.model('Prescription').countDocuments({ clinicId: this.clinicId });
        this.prescriptionNumber = `RX-${todayStr}-${String(count + 1).padStart(4, '0')}`;
    }
    if (this.vitals && !this.vitalsSnapshot) {
        this.vitalsSnapshot = {
            bloodPressure: this.vitals.bloodPressure || '',
            pulseRate: this.vitals.pulse || '',
            weight: this.vitals.weight || ''
        };
    } else if (this.vitalsSnapshot && !this.vitals) {
        this.vitals = {
            bloodPressure: this.vitalsSnapshot.bloodPressure || '',
            pulse: this.vitalsSnapshot.pulseRate || '',
            weight: this.vitalsSnapshot.weight || ''
        };
    }
    if (this.dietaryAdvice && !this.generalAdvice) {
        this.generalAdvice = this.dietaryAdvice;
    } else if (this.generalAdvice && !this.dietaryAdvice) {
        this.dietaryAdvice = this.generalAdvice;
    }
});

// Indexes
PrescriptionSchema.index({ clinicId: 1, createdAt: -1 });
PrescriptionSchema.index({ clinicId: 1, prescriptionNumber: 1 });
PrescriptionSchema.index({ clinicId: 1, patientId: 1, createdAt: -1 });
PrescriptionSchema.index({ clinicId: 1, doctorId: 1, createdAt: -1 });

const Prescription = mongoose.models.Prescription || mongoose.model('Prescription', PrescriptionSchema);
export default Prescription;
