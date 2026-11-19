import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        default: ''
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    password: {
        type: String,
        required: true
    },
    passwordHash: {
        type: String
    },
    phone: {
        type: String,
        default: '',
        trim: true
    },
    role: {
        type: String,
        enum: ['admin', 'doctor', 'staff', 'patient', 'clinic_admin', 'super_admin', 'receptionist'],
        default: 'admin'
    },
    status: {
        type: String,
        enum: ['Active', 'Suspended'],
        default: 'Active'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    permissions: {
        type: [String],
        default: []
    },
    clinicId: {
        type: String,
        default: null,
        index: true
    },
    clinicName: {
        type: String,
        default: ''
    },
    lastLogin: {
        type: Date,
        default: null
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    resetPasswordToken: {
        type: String,
        default: null
    },
    resetPasswordExpires: {
        type: Date,
        default: null
    }
}, { timestamps: true });

// Compound index for multi-tenancy
userSchema.index({ clinicId: 1, createdAt: -1 });

userSchema.pre("save", async function () {
    if (this.isModified("status")) {
        this.isActive = this.status === 'Active';
    } else if (this.isModified("isActive")) {
        this.status = this.isActive ? 'Active' : 'Suspended';
    }

    if (this.isModified("password")) {
        const hash = await bcrypt.hash(this.password, 10);
        this.password = hash;
        this.passwordHash = hash;
    }
});

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
