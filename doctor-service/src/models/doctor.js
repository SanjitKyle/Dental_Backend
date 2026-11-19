import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
    userId: {
        type: String,
        sparse: true
    },
    full_name: {
        type: String,
        required: [true, "Doctor full name is required"],
        trim: true
    },
    email: {
        type: String,
        required: [true, "Doctor email is required"],
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: [true, "Doctor phone is required"],
        trim: true
    },
    specialization: {
        type: String,
        required: [true, "Doctor specialization is required"],
        trim: true,
        default: 'Dermatologist'
    },
    qualifications: {
        type: [String],
        default: ['MBBS', 'MD (Dermatology)']
    },
    experience_years: {
        type: Number,
        required: [true, "Experience in years is required"],
        default: 0
    },
    consultation_fee: {
        type: Number,
        default: 500
    },
    bio: {
        type: String,
        default: ''
    },
    working_days: {
        type: [String],
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    },
    shift_start_time: {
        type: String,
        default: "09:00"
    },
    shift_end_time: {
        type: String,
        default: "17:00"
    },
    status: {
        type: String,
        enum: ['Active', 'On Leave', 'Inactive'],
        default: 'Active'
    },
    clinicId: {
        type: String,
        required: [true, "Clinic ID is required"],
        index: true
    },
    clinicName: {
        type: String,
        default: ''
    }
}, { timestamps: true });

// Compound indexes
doctorSchema.index({ clinicId: 1, createdAt: -1 });
doctorSchema.index({ clinicId: 1, email: 1 });
doctorSchema.index({ clinicId: 1, status: 1 });

<<<<<<< HEAD
export default mongoose.model('Doctor', doctorSchema);
=======
const Doctor = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);
export default Doctor;
>>>>>>> 44c8027 (feat: implement dermatology multi-tenant backend across all clinical services)
