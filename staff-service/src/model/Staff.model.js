import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
    clinicId: {
        type: String,
        required: [true, 'Clinic ID is required'],
        index: true
    },
    clinicName: {
        type: String,
        default: ''
    },
    userId: {
        type: String,
        sparse: true,
        index: true
    },
    employeeuserId: {
        type: String,
        sparse: true
    },
    name: {
        type: String,
        required: [true, 'Staff name is required'],
        trim: true
    },
    fullName: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true
    },
    phoneNumber: {
        type: String,
        trim: true
    },
    designation: {
        type: String,
        default: 'Clinic Assistant',
        trim: true
    },
    department: {
        type: String,
        default: 'General Practice',
        trim: true
    },
    permissions: [{
        type: String
    }],
    status: {
        type: String,
        enum: ['Active', 'On Leave', 'Suspended', 'Inactive', 'ACTIVE', 'ON_LEAVE', 'SUSPENDED', 'TERMINATED'],
        default: 'Active',
        index: true
    },
    createdBy: {
        type: String,
        default: ''
    }
}, { timestamps: true });

staffSchema.pre('validate', function () {
    if (this.name && !this.fullName) {
        this.fullName = this.name;
    } else if (this.fullName && !this.name) {
        this.name = this.fullName;
    }
    if (this.phone && !this.phoneNumber) {
        this.phoneNumber = this.phone;
    } else if (this.phoneNumber && !this.phone) {
        this.phone = this.phoneNumber;
    }
    if (this.userId && !this.employeeuserId) {
        this.employeeuserId = this.userId;
    } else if (this.employeeuserId && !this.userId) {
        this.userId = this.employeeuserId;
    }
});

// Indexes
staffSchema.index({ clinicId: 1, createdAt: -1 });
staffSchema.index({ clinicId: 1, email: 1 });
staffSchema.index({ clinicId: 1, status: 1 });

const Staff = mongoose.models.Staff || mongoose.model('Staff', staffSchema);
export default Staff;
