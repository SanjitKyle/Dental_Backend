import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
    // Links to the Auth Service so doctors can log in
    userId: {
        type: String,
        sparse: true
    },
    full_name: {
        type: String
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    phone: {
        type: String,
        required: true
    },

    // Professional Details
    specialization: {
        type: String,
        required: true,
                enum: [
            'General Dentist', 'General Dentistry',
            'Orthodontist', 'Orthodontics',
            'Endodontist', 'Endodontics',
            'Pediatric Dentist', 'Pediatric Dentistry',
            'Oral Surgeon', 'Oral Surgery',
            'Prosthodontist', 'Prosthodontics',
            'Periodontist', 'Periodontics','Skin Care','Aesthetic Dermatology'
        ]
    },
    qualifications: {
        type: [String], // Array of degrees e.g., ["BDS", "MDS"]
        default: ['BDS'],
        index:true
    },
    experience_years: {
        type: Number,
        required: true
    },
    consultation_fee: {
        type: Number,
    },
    bio: {
        type: String,
    },

    // Scheduling & Availability
    working_days: {
        type: [String],
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    },
    shift_start_time: {
        type: String,
        default: "09:00 AM"
    },
    shift_end_time: {
        type: String,
        default: "05:00 PM"
    },

    // Status
    status: {
        type: String,
        enum: ['Active', 'On Leave', 'Inactive'],
        default: 'Active'
    },

    // Multi-tenant SaaS isolation
    clinicId: {
        type: String,
        default: null,
        index: true
    },
    clinicName: {
        type: String,
        default: null
    }
}, { timestamps: true });

doctorSchema.index({ clinicId: 1, createdAt: -1 });

export default mongoose.model('Doctor', doctorSchema);
