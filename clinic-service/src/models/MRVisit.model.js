import mongoose from 'mongoose';

const SampleGivenSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: [true, 'Sample product name is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'Quantity must be at least 1'],
    },
    batchNo: {
      type: String,
      trim: true,
      default: '',
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    sampleImage: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const MRVisitSchema = new mongoose.Schema(
  {
    mrId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MedicalRepresentative',
      required: [true, 'Medical Representative ID (mrId) is required'],
      index: true,
    },
    mrName: {
      type: String,
      trim: true,
      default: '',
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    doctorId: {
      type: String,
      default: '',
    },
    doctorName: {
      type: String,
      trim: true,
      default: '',
    },
    visitDate: {
      type: Date,
      required: [true, 'Visit date is required'],
      index: true,
    },
    visitTime: {
      type: String,
      trim: true,
      default: '',
    },
    purpose: {
      type: String,
      enum: ['Product Detailing', 'Sample Drop', 'Order / Restock', 'Equipment Demo', 'Follow-up'],
      default: 'Product Detailing',
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Cancelled'],
      default: 'Scheduled',
      index: true,
    },
    nextFollowUpDate: {
      type: Date,
      default: null,
    },
    discussionNotes: {
      type: String,
      default: '',
    },
    samplesGiven: {
      type: [SampleGivenSchema],
      default: [],
    },
    clinicId: {
      type: String,
      required: [true, 'Clinic ID is required'],
      index: true,
    },
    clinicName: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

MRVisitSchema.index({ clinicId: 1, visitDate: -1, createdAt: -1 });
MRVisitSchema.index({ clinicId: 1, mrId: 1 });
MRVisitSchema.index({ clinicId: 1, status: 1 });

export default mongoose.models.MRVisit || mongoose.model('MRVisit', MRVisitSchema);
