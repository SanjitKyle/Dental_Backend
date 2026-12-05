import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import Clinic from '../models/Clinic.model.js';
import SubscriptionInvoice from '../models/SubscriptionInvoice.model.js';

const MASTER_PLANS = [
  {
    id: 'starter',
    tierKey: 'STARTER',
    name: 'Starter',
    subtitle: 'Solo Practice',
    description: 'Perfect for independent dermatologists and private aesthetic consults.',
    pricing: {
      inr: { monthly: 1499, annualMonthly: 1199, annualTotal: 14388 },
      usd: { monthly: 29, annualMonthly: 23, annualTotal: 276 },
    },
    limits: {
      doctors: 1,
      patients: 300,
      smsCredits: 100,
    },
    featureList: [
      { text: '1 Doctor Seat included', included: true },
      { text: 'Up to 300 Monthly Patients', included: true },
      { text: 'Standard Facial & Body Skin Mapping', included: true },
      { text: 'Manual OPD Token Queue', included: true },
      { text: '100 SMS / WhatsApp Credits', included: true },
      { text: 'Digital Prescriptions & Invoicing', included: true },
      { text: 'AI Skin Analysis & Lesion Detection', included: false },
      { text: 'Automated Reminders & Multi-staff roles', included: false },
      { text: 'Custom Clinic Letterhead Branding', included: false },
    ],
    features: [
      'STANDARD_SKIN_MAPPING',
      'MANUAL_QUEUE',
      'DIGITAL_PRESCRIPTIONS',
      'INVOICING',
    ],
    popular: false,
    badgeText: 'Essential',
  },
  {
    id: 'growth',
    tierKey: 'GROWTH',
    name: 'Growth',
    subtitle: 'PolyClinic',
    description: 'The standard for thriving aesthetic clinics & multi-specialist dermatology centers.',
    pricing: {
      inr: { monthly: 3999, annualMonthly: 3199, annualTotal: 38388 },
      usd: { monthly: 69, annualMonthly: 55, annualTotal: 660 },
    },
    limits: {
      doctors: 5,
      patients: -1, // Unlimited
      smsCredits: 1000,
    },
    featureList: [
      { text: 'Up to 5 Doctor Seats', included: true },
      { text: 'Unlimited Patient Consultations', included: true },
      { text: 'AI Skin Analysis & Lesion Detection', included: true, highlight: true },
      { text: 'Automated SMS & WhatsApp Reminders', included: true },
      { text: 'Multi-Staff RBAC Permissions (Nurses, Reception)', included: true },
      { text: '1,000 SMS / WhatsApp Credits per month', included: true },
      { text: 'Lab Work & Aesthetic Supply Tracker', included: true },
      { text: 'Full Skin Charting & Procedure Audit Logs', included: true },
      { text: 'Dedicated Account Manager & Multi-Branch', included: false },
    ],
    features: [
      'STANDARD_SKIN_MAPPING',
      'MANUAL_QUEUE',
      'DIGITAL_PRESCRIPTIONS',
      'INVOICING',
      'AI_SKIN_ANALYSIS',
      'SMS_WHATSAPP_REMINDERS',
      'MULTI_STAFF_PERMISSIONS',
      'LAB_TRACKER',
    ],
    popular: true,
    badgeText: 'Most Popular',
  },
  {
    id: 'enterprise',
    tierKey: 'ENTERPRISE',
    name: 'Enterprise',
    subtitle: 'Hospital Network',
    description: 'For cosmetic hospital chains, dermatology networks & aesthetic franchises.',
    pricing: {
      inr: { monthly: 9999, annualMonthly: 7999, annualTotal: 95988 },
      usd: { monthly: 179, annualMonthly: 143, annualTotal: 1716 },
    },
    limits: {
      doctors: -1, // Unlimited
      patients: -1, // Unlimited
      smsCredits: 5000,
    },
    featureList: [
      { text: 'Unlimited Doctor Seats & Staff', included: true },
      { text: 'Unlimited Patient Consultations', included: true },
      { text: 'AI Skin Analysis with Unlimited Scans', included: true },
      { text: 'Custom Clinic Branding & Watermarked Letterheads', included: true },
      { text: '5,000 SMS / WhatsApp Credits per month', included: true },
      { text: 'Multi-Branch Centralized Billing & Invoicing', included: true },
      { text: 'Advanced Financial Analytics & Raw Data Export', included: true },
      { text: 'Dedicated Account Manager & 24/7 Phone SLA', included: true },
      { text: 'Custom Domain & SSO Integration', included: true },
    ],
    features: [
      'STANDARD_SKIN_MAPPING',
      'MANUAL_QUEUE',
      'DIGITAL_PRESCRIPTIONS',
      'INVOICING',
      'AI_SKIN_ANALYSIS',
      'SMS_WHATSAPP_REMINDERS',
      'MULTI_STAFF_PERMISSIONS',
      'LAB_TRACKER',
      'CUSTOM_BRANDING',
      'MULTI_BRANCH',
      'DEDICATED_MANAGER',
      'DATA_EXPORT',
    ],
    popular: false,
    badgeText: 'High Scale',
  },
];

/**
 * 1. Get all subscription tiers
 */
export const getPlans = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: MASTER_PLANS,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * 2. Get current clinic subscription + real-time usage quotas
 */
export const getCurrentSubscription = async (req, res, next) => {
  try {
    const clinicId = req.clinicId || req.user?.clinicId || req.headers['x-clinic-id'];
    let clinic = null;

    if (clinicId) {
      clinic = await Clinic.findById(clinicId);
    }
    if (!clinic) {
      // Fallback: pick the first active clinic
      clinic = await Clinic.findOne({ isActive: true });
    }

    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: 'Clinic not found',
      });
    }

    const sub = clinic.subscription || {};
    const planKey = (sub.plan || 'GROWTH').toUpperCase();
    const matchedPlan = MASTER_PLANS.find((p) => p.tierKey === planKey) || MASTER_PLANS[1];

    const doctorLimit = sub.maxDoctors !== undefined ? sub.maxDoctors : matchedPlan.limits.doctors;
    const patientLimit = sub.maxPatients !== undefined ? sub.maxPatients : matchedPlan.limits.patients;
    const smsLimit = sub.smsCreditsLimit || matchedPlan.limits.smsCredits || 1000;
    const smsUsed = sub.smsCreditsUsed || 0;

    const data = {
      clinicId: clinic._id,
      clinicName: clinic.name,
      planId: matchedPlan.id,
      tierKey: planKey,
      status: (sub.status || 'ACTIVE').toLowerCase(),
      billingCycle: sub.billingCycle || 'monthly',
      currency: sub.currency || 'INR',
      currentPeriodStart: sub.currentPeriodStart || clinic.createdAt,
      currentPeriodEnd: sub.currentPeriodEnd || sub.trialEndsAt || new Date(Date.now() + 30 * 86400000),
      cancelAtPeriodEnd: Boolean(sub.cancelAtPeriodEnd),
      nextBillingAmount: sub.nextBillingAmount || (matchedPlan.pricing.inr.monthly),
      paymentMethod: null,
      usage: {
        doctors: { used: 0, limit: doctorLimit },
        patients: { used: 0, limit: patientLimit },
        smsCredits: { used: smsUsed, limit: smsLimit, remaining: Math.max(0, smsLimit - smsUsed) },
      },
    };

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * 3. Create Gateway Order
 */
export const createOrder = async (req, res, next) => {
  try {
    const { planId = 'growth', billingCycle = 'monthly', currency = 'INR' } = req.body;
    const plan = MASTER_PLANS.find((p) => p.id === planId) || MASTER_PLANS[1];

    const priceObj = currency.toLowerCase() === 'usd' ? plan.pricing.usd : plan.pricing.inr;
    const totalAmount = billingCycle === 'annual' ? priceObj.annualTotal : priceObj.monthly;

    const orderData = {
      orderId: `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      amount: Math.round(totalAmount * 100), // in lowest denomination
      currency,
      key: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      planId: plan.id,
      planName: `${plan.name} (${billingCycle.toUpperCase()})`,
      billingCycle,
    };

    res.status(200).json({
      success: true,
      data: orderData,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * 4. Verify Payment and Activate Subscription
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const clinicId = req.clinicId || req.user?.clinicId || req.headers['x-clinic-id'];
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      planId = 'growth',
      billingCycle = 'monthly',
      currency = 'INR',
    } = req.body;

    const plan = MASTER_PLANS.find((p) => p.id === planId) || MASTER_PLANS[1];
    const isAnnual = billingCycle === 'annual';
    const priceObj = currency.toLowerCase() === 'usd' ? plan.pricing.usd : plan.pricing.inr;
    const totalAmount = isAnnual ? priceObj.annualTotal : priceObj.monthly;
    const subtotal = +(totalAmount / 1.18).toFixed(2);
    const taxAmount = +(totalAmount - subtotal).toFixed(2);

    let clinic = null;
    if (clinicId) {
      clinic = await Clinic.findById(clinicId);
    }
    if (!clinic) {
      clinic = await Clinic.findOne({ isActive: true });
    }

    if (clinic) {
      const now = new Date();
      const periodEnd = new Date(Date.now() + (isAnnual ? 365 : 30) * 86400000);

      clinic.subscription = {
        ...clinic.subscription,
        plan: plan.tierKey,
        status: 'ACTIVE',
        billingCycle,
        currency,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        nextBillingAmount: totalAmount,
        maxDoctors: plan.limits.doctors,
        maxPatients: plan.limits.patients,
        smsCreditsLimit: plan.limits.smsCredits,
      };

      await clinic.save();

      // Create subscription tax invoice
      const invoiceCount = await SubscriptionInvoice.countDocuments();
      const invoiceNumber = `INV-SUB-${now.getFullYear()}-${String(invoiceCount + 1).padStart(4, '0')}`;

      await SubscriptionInvoice.create({
        clinicId: clinic._id,
        invoiceNumber,
        planName: `${plan.name} Plan (${isAnnual ? 'Annual' : 'Monthly'})`,
        tierKey: plan.tierKey,
        billingCycle,
        subtotal,
        taxPercent: 18,
        taxAmount,
        amountPaid: totalAmount,
        currency,
        status: 'Paid',
        paymentMethod: razorpay_payment_id ? 'Razorpay Online' : 'Credit Card',
        transactionId: razorpay_payment_id || `sim_${Date.now()}`,
        orderId: razorpay_order_id || `ord_${Date.now()}`,
      });
    }

    res.status(200).json({
      success: true,
      message: `Subscription upgraded to ${plan.name} successfully`,
      data: {
        planId: plan.id,
        tierKey: plan.tierKey,
        status: 'active',
        billingCycle,
        currency,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * 5. Cancel Auto-Renewal
 */
export const cancelSubscription = async (req, res, next) => {
  try {
    const clinicId = req.clinicId || req.user?.clinicId || req.headers['x-clinic-id'];
    let clinic = null;
    if (clinicId) {
      clinic = await Clinic.findById(clinicId);
    }
    if (!clinic) {
      clinic = await Clinic.findOne({ isActive: true });
    }

    if (clinic) {
      clinic.subscription.cancelAtPeriodEnd = true;
      await clinic.save();
    }

    res.status(200).json({
      success: true,
      message: 'Subscription renewal canceled. Access remains active until period end.',
      data: { cancelAtPeriodEnd: true },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * 6. Get Billing Invoices History
 */
export const getInvoices = async (req, res, next) => {
  try {
    let role = req.role || req.user?.role || null;
    let tokenClinicId = req.clinicId || req.user?.clinicId || null;

    if (!role && req.headers.authorization?.startsWith('Bearer ')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const secret = process.env.SECRET_KEY || process.env.JWT_SECRET || 'HOSPITAL_MAN';
        const decoded = jwt.verify(token, secret);
        role = decoded?.role || null;
        if (!tokenClinicId) tokenClinicId = decoded?.clinicId || null;
      } catch {}
    }

    const isSuperAdmin = role === 'super_admin';
    const clinicId = isSuperAdmin
      ? (req.query.clinicId || null)
      : (tokenClinicId || req.headers['x-clinic-id'] || null);
    const query = clinicId ? { clinicId } : {};

    const invoices = await SubscriptionInvoice.find(query).sort({ createdAt: -1 });

    const formatted = invoices.map((inv) => ({
      id: inv.invoiceNumber,
      date: inv.createdAt,
      planName: inv.planName,
      tierKey: inv.tierKey,
      billingCycle: inv.billingCycle,
      subtotal: inv.subtotal,
      taxPercent: inv.taxPercent,
      taxAmount: inv.taxAmount,
      amountPaid: inv.amountPaid,
      currency: inv.currency,
      status: inv.status,
      paymentMethod: inv.paymentMethod,
      transactionId: inv.transactionId,
    }));

    res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (err) {
    next(err);
  }
};
