import mongoose from 'mongoose';

const MedicalRepresentativeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'MR name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    productsOrBrands: {
      type: [String],
      default: [],
    },
    territory: {
      type: String,
      trim: true,
      default: '',
    },
    assignedDoctorId: {
      type: String,
      default: '',
    },
    assignedDoctorName: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
      index: true,
    },
    notes: {
      type: String,
      default: '',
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

MedicalRepresentativeSchema.index({ clinicId: 1, createdAt: -1 });
MedicalRepresentativeSchema.index({ clinicId: 1, status: 1 });

export default mongoose.models.MedicalRepresentative ||
  mongoose.model('MedicalRepresentative', MedicalRepresentativeSchema);
