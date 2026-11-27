import mongoose from 'mongoose';

const lineItemSchema = new mongoose.Schema({
  description: { type: String, required: [true, 'Item description is required'], trim: true },
  qty: { type: Number, required: true, default: 1 },
  rate: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  amount: { type: Number },
}, { _id: false });

const invoiceSchema = new mongoose.Schema({
  clinicId: {
    type: String,
    required: [true, 'Clinic ID is required'],
    index: true,
  },
  clinicName: {
    type: String,
    default: '',
  },
  invoiceNumber: {
    type: String,
    unique: true,
    required: true,
    index: true,
  },
  patientId: {
    type: String,
    required: [true, 'Patient ID is required'],
    index: true,
  },
  doctorId: {
    type: String,
    default: null,
    index: true,
  },
  appointmentId: {
    type: String,
    default: null,
  },
  invoiceDate: {
    type: Date,
    default: Date.now,
  },
  dueDate: {
    type: Date,
  },
  items: {
    type: [lineItemSchema],
    required: true,
  },
  subtotal: {
    type: Number,
    required: true,
  },
  taxPercent: {
    type: Number,
    default: 0,
  },
  taxAmount: {
    type: Number,
    default: 0,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Insurance'],
    default: 'Cash',
  },
  paymentDate: {
    type: Date,
    default: null,
  },
  status: {
    type: String,
    enum: ['Paid', 'Pending', 'Overdue', 'Cancelled'],
    default: 'Pending',
    index: true,
  },
  notes: {
    type: String,
    default: '',
  },
  createdBy: {
    type: String,
  },
}, { timestamps: true });

// Auto-generate globally unique invoice number INV-YYYY-XXXX
invoiceSchema.pre('validate', async function () {
  if (!this.invoiceNumber) {
    const year = new Date().getFullYear();
    const InvoiceModel = mongoose.models.Invoice || mongoose.model('Invoice');

    const latest = await InvoiceModel.findOne(
      { invoiceNumber: new RegExp(`^INV-${year}-`) },
      { invoiceNumber: 1 }
    ).sort({ invoiceNumber: -1 }).collation({ locale: 'en_US', numericOrdering: true }).lean();

    let nextSeq = 1;
    if (latest && latest.invoiceNumber) {
      const parts = latest.invoiceNumber.split('-');
      const lastNum = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(lastNum)) {
        nextSeq = lastNum + 1;
      }
    }

    let candidate = `INV-${year}-${String(nextSeq).padStart(4, '0')}`;
    while (await InvoiceModel.exists({ invoiceNumber: candidate })) {
      nextSeq++;
      candidate = `INV-${year}-${String(nextSeq).padStart(4, '0')}`;
    }

    this.invoiceNumber = candidate;
  }
});

// Indexes
invoiceSchema.index({ clinicId: 1, createdAt: -1 });
invoiceSchema.index({ clinicId: 1, status: 1, invoiceNumber: 1 });
invoiceSchema.index({ clinicId: 1, patientId: 1 });
invoiceSchema.index({ clinicId: 1, doctorId: 1 });

const Invoice = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);
export default Invoice;
