import mongoose from 'mongoose';

const ClinicSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Clinic name is required'],
      trim: true,
      index: true,
    },
    tagline: {
      type: String,
      default: 'Specialized Dermatology & Cosmetology Care',
      trim: true,
    },
    ownerName: {
      type: String,
      trim: true,
      default: 'Medical Director',
    },
    ownerEmail: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
    },
    ownerUserId: {
      type: String,
      default: null,
    },
    phone: {
      type: String,
      required: [true, 'Clinic phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    address: {
      type: mongoose.Schema.Types.Mixed,
      default: '',
    },
    city: {
      type: String,
      default: '',
      trim: true,
    },
    state: {
      type: String,
      default: '',
      trim: true,
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
    logoUrl: {
      type: String,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
    letterheadUrl: {
      type: String,
      default: '',
    },
    gstin: {
      type: String,
      default: '',
      trim: true,
    },
    workingHours: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '20:00' },
      days: {
        type: [String],
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      },
    },

    // 🔔 Notification & Automation Settings
    smsReminders: {
      type: Boolean,
      default: true,
    },
    whatsappAlerts: {
      type: Boolean,
      default: true,
    },
    emailReceipts: {
      type: Boolean,
      default: true,
    },
    autoQueueCalling: {
      type: Boolean,
      default: false,
    },

    // 💳 Multi-Tenant SaaS Subscription & Entitlements
    subscription: {
      plan: {
        type: String,
        enum: ['TRIAL', 'STARTER', 'GROWTH', 'PRO', 'ENTERPRISE'],
        default: 'GROWTH',
      },
      status: {
        type: String,
        enum: ['ACTIVE', 'TRIALING', 'PAST_DUE', 'CANCELLED', 'EXPIRED'],
        default: 'ACTIVE',
      },
      billingCycle: {
        type: String,
        enum: ['monthly', 'annual'],
        default: 'monthly',
      },
      currency: {
        type: String,
        default: 'INR',
      },
      trialEndsAt: {
        type: Date,
        default: () => {
          const d = new Date();
          d.setMonth(d.getMonth() + 2);
          return d;
        },
      },
      currentPeriodStart: {
        type: Date,
        default: () => new Date(),
      },
      currentPeriodEnd: {
        type: Date,
        default: () => {
          const d = new Date();
          d.setMonth(d.getMonth() + 2);
          return d;
        },
      },
      cancelAtPeriodEnd: {
        type: Boolean,
        default: false,
      },
      nextBillingAmount: {
        type: Number,
        default: 3999,
      },
      maxDoctors: {
        type: Number,
        default: 5,
      },
      maxPatients: {
        type: Number,
        default: -1,
      },
      maxStaff: {
        type: Number,
        default: 20,
      },
      smsCreditsUsed: {
        type: Number,
        default: 0,
      },
      smsCreditsLimit: {
        type: Number,
        default: 1000,
      },
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Keep logo and logoUrl in sync
ClinicSchema.pre('save', function () {
  if (this.logoUrl && !this.logo) {
    this.logo = this.logoUrl;
  } else if (this.logo && !this.logoUrl) {
    this.logoUrl = this.logo;
  }
});

ClinicSchema.index({ 'subscription.status': 1, isActive: 1 });
ClinicSchema.index({ createdAt: -1 });

export default mongoose.models.Clinic || mongoose.model('Clinic', ClinicSchema);
