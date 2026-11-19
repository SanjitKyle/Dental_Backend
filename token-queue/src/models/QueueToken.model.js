import mongoose from 'mongoose';

const QueueTokenSchema = new mongoose.Schema(
  {
    clinicId: {
      type: String,
      required: [true, 'Clinic ID is required'],
      index: true,
    },
    clinicName: {
      type: String,
      default: '',
    },
    date: {
      type: String, // 'YYYY-MM-DD'
      required: [true, 'Queue date is required'],
      index: true,
      default: () => new Date().toISOString().split('T')[0],
    },
    queueDate: {
      type: String,
      index: true,
      default: () => new Date().toISOString().split('T')[0],
    },
    tokenNumber: {
      type: mongoose.Schema.Types.Mixed, // integer or string like T-01
      required: true,
      index: true,
    },
    tokenCode: {
      type: String, // e.g. 'T-01', 'EM-01'
      default: '',
    },
    doctorId: {
      type: String,
      required: [true, 'Doctor ID is required'],
      index: true,
    },
    doctorName: {
      type: String,
      required: [true, 'Doctor name is required'],
    },
    patientId: {
      type: String,
      required: [true, 'Patient ID reference is required'],
      index: true,
    },
    patientName: {
      type: String,
      required: true,
    },
    patientPhone: {
      type: String,
      default: '',
    },
    appointmentId: {
      type: String,
      default: null,
    },
    tokenType: {
      type: String,
      enum: ['APPOINTMENT', 'WALK_IN', 'EMERGENCY'],
      default: 'WALK_IN',
    },
    priority: {
      type: String,
      enum: ['EMERGENCY', 'URGENT', 'SENIOR', 'APPOINTMENT', 'NORMAL'],
      default: 'NORMAL',
    },
    status: {
      type: String,
      enum: ['WAITING', 'IN_CONSULTATION', 'COMPLETED', 'SKIPPED', 'CANCELLED'],
      default: 'WAITING',
      index: true,
    },
    calledAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
    service: {
      type: String,
      default: 'General Consultation',
    },
    issuedBy: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

QueueTokenSchema.pre('validate', function () {
  if (this.date && !this.queueDate) {
    this.queueDate = this.date;
  } else if (this.queueDate && !this.date) {
    this.date = this.queueDate;
  }
  if (!this.tokenCode && this.tokenNumber) {
    this.tokenCode = typeof this.tokenNumber === 'number' ? `T-${String(this.tokenNumber).padStart(2, '0')}` : String(this.tokenNumber);
  }
});

// Indexes
QueueTokenSchema.index({ clinicId: 1, createdAt: -1 });
QueueTokenSchema.index({ clinicId: 1, doctorId: 1, date: 1, status: 1 });
QueueTokenSchema.index({ clinicId: 1, doctorId: 1, queueDate: 1, status: 1 });

const QueueToken = mongoose.models.QueueToken || mongoose.model('QueueToken', QueueTokenSchema);
export default QueueToken;
