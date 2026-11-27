import mongoose from "mongoose";

const patientSchema = new mongoose.Schema({
    userId: {
        type: String,
        sparse: true
    },
    clinicId: {
        type: String,
        required: [true, "Clinic ID is required"],
        index: true
    },
    clinicName: {
        type: String,
        default: ''
    },
    patientNumber: {
        type: String,
        unique: true,
        sparse: true,
        index: true
    },
    full_name: {
        type: String,
        required: [true, "Patient full name is required"],
        trim: true
    },
    date_of_birth: {
        type: Date
    },
    age: {
        type: mongoose.Schema.Types.Mixed
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        default: 'Male'
    },
    blood_group: {
        type: String,
        default: ''
    },
    phone: {
        type: String,
        required: [true, "Phone number is required"],
        trim: true,
        index: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: ''
    },
    address: {
        type: String,
        default: ''
    },
    height: {
        type: mongoose.Schema.Types.Mixed, // in cm
        default: ''
    },
    weight: {
        type: mongoose.Schema.Types.Mixed, // in kg
        default: ''
    },
    skinType: {
        type: String,
        enum: ['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal', ''],
        default: 'Normal'
    },
    fitzpatrickScale: {
        type: String,
        enum: ['Type I', 'Type II', 'Type III', 'Type IV', 'Type V', 'Type VI', ''],
        default: 'Type III'
    },
    medicalAlerts: {
        type: [String],
        default: []
    },
    allergies: {
        type: [String],
        default: []
    },
    note: {
        type: String,
        default: ''
    },
    emergency_contact_name: {
        type: String,
        default: ''
    },
    emergency_contact_phone: {
        type: String,
        default: ''
    },
    emergencty_contact_phone: {
        type: String,
        default: ''
    },
    relation: {
        type: String,
        default: ''
    },
    last_visit: {
        type: String,
        default: ''
    },
    assigned_doctor_id: {
        type: String,
        default: null
    },
    assigned_doctor_name: {
        type: String,
        default: ''
    },
    created_by: {
        type: String,
        default: ''
    },
    isDeleted: {
        type: Boolean,
        default: false,
        index: true
    },
    deletedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

// Auto-generate globally unique patientNumber PT-YYYY-XXXXX
patientSchema.pre("save", async function () {
    if (!this.patientNumber) {
        const year = new Date().getFullYear();
        const PatientModel = mongoose.models.Patient || mongoose.model('Patient');

        const latestPatient = await PatientModel.findOne(
            { patientNumber: new RegExp(`^PT-${year}-`) },
            { patientNumber: 1 }
        ).sort({ patientNumber: -1 }).collation({ locale: 'en_US', numericOrdering: true }).lean();

        let nextSeq = 1;
        if (latestPatient && latestPatient.patientNumber) {
            const parts = latestPatient.patientNumber.split('-');
            const lastNum = parseInt(parts[parts.length - 1], 10);
            if (!isNaN(lastNum)) {
                nextSeq = lastNum + 1;
            }
        }

        let candidate = `PT-${year}-${String(nextSeq).padStart(5, '0')}`;
        while (await PatientModel.exists({ patientNumber: candidate })) {
            nextSeq++;
            candidate = `PT-${year}-${String(nextSeq).padStart(5, '0')}`;
        }

        this.patientNumber = candidate;
    }
    if (this.emergency_contact_phone && !this.emergencty_contact_phone) {
        this.emergencty_contact_phone = this.emergency_contact_phone;
    } else if (this.emergencty_contact_phone && !this.emergency_contact_phone) {
        this.emergency_contact_phone = this.emergencty_contact_phone;
    }
    if (this.medicalAlerts && this.medicalAlerts.length > 0 && (!this.allergies || this.allergies.length === 0)) {
        this.allergies = this.medicalAlerts;
    }
});

// Indexes
patientSchema.index({ clinicId: 1, createdAt: -1 });
patientSchema.index({ clinicId: 1, phone: 1 });
patientSchema.index({ full_name: "text", phone: "text" });

const Patient = mongoose.models.Patient || mongoose.model('Patient', patientSchema);
export default Patient;
