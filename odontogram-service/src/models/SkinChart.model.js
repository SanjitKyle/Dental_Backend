import mongoose from 'mongoose';

const SkinProcedureLogSchema = new mongoose.Schema({
    procedureName: {
        type: String,
        required: [true, 'Procedure name is required'],
        trim: true
    },
    regionId: {
        type: String,
        required: [true, 'Region ID is required'],
        trim: true
    },
    performedBy: {
        type: String,
        default: ''
    },
    date: {
        type: Date,
        default: Date.now
    },
    reactionNotes: {
        type: String,
        default: ''
    },
    nextSessionDue: {
        type: Date,
        default: null
    }
}, { _id: true, timestamps: true });

const RegionConcernSchema = new mongoose.Schema({
    concern: {
        type: String, // e.g. "Acne", "Hyperpigmentation", "Rosacea", "Melasma", "Fine Lines"
        default: ''
    },
    severity: {
        type: String, // e.g. "Mild", "Moderate", "Severe"
        default: 'Mild'
    },
    recommendedTreatment: {
        type: String, // e.g. "Chemical Peel", "Laser Toning", "Topical Retinoid"
        default: ''
    },
    notes: {
        type: String,
        default: ''
    }
}, { _id: false });

const SkinChartSchema = new mongoose.Schema({
    clinicId: {
        type: String,
        required: [true, 'Clinic ID is required'],
        index: true
    },
    patientId: {
        type: String,
        required: [true, 'Patient ID is required'],
        index: true
    },
    view: {
        type: String,
        enum: ['Face', 'Body'],
        default: 'Face'
    },
    bodySide: {
        type: String,
        enum: ['front', 'back'],
        default: 'front'
    },
    // Map of regionId (forehead, left_cheek, right_cheek, nose, chin, neck, chest, upper_back, arms, etc.) -> concern details
    regions: {
        type: Map,
        of: RegionConcernSchema,
        default: () => new Map()
    },
    doctorNotes: {
        type: String,
        default: ''
    },
    updatedBy: {
        type: String,
        default: null
    },
    history: {
        type: [SkinProcedureLogSchema],
        default: []
    }
}, {
    timestamps: true
});

// Indexes
SkinChartSchema.index({ clinicId: 1, createdAt: -1 });
SkinChartSchema.index({ clinicId: 1, patientId: 1 });

const SkinChart = mongoose.models.SkinChart || mongoose.model('SkinChart', SkinChartSchema);
export default SkinChart;
