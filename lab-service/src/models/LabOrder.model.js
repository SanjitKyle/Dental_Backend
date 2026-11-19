import mongoose from 'mongoose';

const LabOrderSchema = new mongoose.Schema({
    clinicId: {
        type: String,
        required: [true, 'Clinic ID is required'],
        index: true
    },
    clinicName: {
        type: String,
        default: ''
    },
    orderNumber: {
        type: String,
        unique: true,
        required: true,
        index: true
    },
    patientId: {
        type: String,
        default: null,
        index: true
    },
    patientName: {
        type: String,
        default: ''
    },
    patientPhone: {
        type: String,
        default: ''
    },
    doctorId: {
        type: String,
        default: null,
        index: true
    },
    labName: {
        type: String, // supplier e.g. "DermaCare Supplies", "SkinPro Clinical"
        required: [true, 'Lab / supplier name is required'],
        trim: true
    },
    productType: {
        type: String, // e.g. "Barrier repair moisturizer", "Custom depigmenting serum", "Chemical peel stock"
        required: [true, 'Product type is required'],
        trim: true
    },
    targetSkinType: {
        type: String, // or shade
        default: ''
    },
    sentDate: {
        type: Date,
        default: Date.now
    },
    expectedDelivery: {
        type: Date,
        default: null
    },
    receivedDate: {
        type: Date,
        default: null
    },
    labCost: {
        type: Number,
        default: 0
    },
    patientPrice: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['Order Placed', 'Dispatched', 'In Transit', 'Received at Clinic', 'Stocked'],
        default: 'Order Placed',
        index: true
    },
    notes: {
        type: String,
        default: ''
    },
    createdBy: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Auto-generate orderNumber LAB-YYYY-XXX
LabOrderSchema.pre('validate', async function () {
    if (!this.orderNumber) {
        const year = new Date().getFullYear();
        const count = await mongoose.model('LabOrder').countDocuments({ clinicId: this.clinicId });
        this.orderNumber = `LAB-${year}-${String(count + 1).padStart(3, '0')}`;
    }
});

// Indexes
LabOrderSchema.index({ clinicId: 1, createdAt: -1 });
LabOrderSchema.index({ clinicId: 1, orderNumber: 1 });
LabOrderSchema.index({ clinicId: 1, status: 1 });

const LabOrder = mongoose.models.LabOrder || mongoose.model('LabOrder', LabOrderSchema);
export default LabOrder;
