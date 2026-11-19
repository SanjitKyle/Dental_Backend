import mongoose from 'mongoose';

const SubscriptionInvoiceSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    planName: {
      type: String,
      required: true,
    },
    tierKey: {
      type: String,
      enum: ['STARTER', 'GROWTH', 'ENTERPRISE'],
      required: true,
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'annual'],
      default: 'monthly',
    },
    subtotal: {
      type: Number,
      required: true,
    },
    taxPercent: {
      type: Number,
      default: 18,
    },
    taxAmount: {
      type: Number,
      required: true,
    },
    amountPaid: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: ['Paid', 'Refunded', 'Failed'],
      default: 'Paid',
    },
    paymentMethod: {
      type: String,
      default: 'Razorpay Online',
    },
    transactionId: {
      type: String,
      default: '',
    },
    orderId: {
      type: String,
      default: '',
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

SubscriptionInvoiceSchema.index({ clinicId: 1, createdAt: -1 });

export default mongoose.models.SubscriptionInvoice ||
  mongoose.model('SubscriptionInvoice', SubscriptionInvoiceSchema);
