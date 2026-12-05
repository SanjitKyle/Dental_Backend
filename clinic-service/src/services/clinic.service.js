import * as clinicRepo from '../repository/clinic.repository.js';
import AppError from '../utils/AppError.js';
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:5001/api/auth';

/**
 * Helper to calculate 2 months (60 days) free trial end date
 */
export const getTwoMonthsExpiry = () => {
  const d = new Date();
  d.setMonth(d.getMonth() + 2);
  return d;
};

/**
 * Create Clinic Tenant Only (Used by auth-service or direct creation)
 * First step of onboarding: stores the clinic and generates the clinicId (_id).
 */
export const createClinicTenantOnly = async (payload) => {
  const {
    clinicName,
    name,
    ownerName,
    ownerEmail,
    phone,
    city,
    state,
    address,
    tagline,
    website,
    logoUrl,
    letterheadUrl,
    smsReminders,
    whatsappAlerts,
    emailReceipts,
    autoQueueCalling
  } = payload;

  const finalName = clinicName || name;
  if (!finalName || !ownerEmail) {
    throw new AppError('Clinic name and email are required', 400);
  }

  const cleanEmail = ownerEmail.toLowerCase().trim();
  const existingClinic = await clinicRepo.findClinicByEmail(cleanEmail);
  if (existingClinic) {
    throw new AppError('A clinic is already registered under this email address', 409);
  }

  return await clinicRepo.createClinic({
    name: finalName.trim(),
    tagline: tagline || 'Specialized Dermatology & Cosmetology Care',
    ownerName: ownerName ? ownerName.trim() : 'Medical Director',
    ownerEmail: cleanEmail,
    phone: String(phone || '').trim(),
    address: address || '',
    city: city || '',
    state: state || '',
    website: website || '',
    logoUrl: logoUrl || '',
    logo: logoUrl || '',
    letterheadUrl: letterheadUrl || '',
    smsReminders: smsReminders !== undefined ? !!smsReminders : true,
    whatsappAlerts: whatsappAlerts !== undefined ? !!whatsappAlerts : true,
    emailReceipts: emailReceipts !== undefined ? !!emailReceipts : true,
    autoQueueCalling: autoQueueCalling !== undefined ? !!autoQueueCalling : false,
    subscription: {
      plan: 'GROWTH',
      status: 'ACTIVE',
      billingCycle: 'monthly',
      currency: 'INR',
      trialEndsAt: getTwoMonthsExpiry(), // 2-month Free Trial on Growth Package
      currentPeriodStart: new Date(),
      currentPeriodEnd: getTwoMonthsExpiry(),
      nextBillingAmount: 3999,
      maxDoctors: 5,
      maxPatients: -1,
      maxStaff: 20,
      smsCreditsLimit: 1000,
      smsCreditsUsed: 0,
    },
  });
};

/**
 * Register a new Dental Clinic:
 * 1. Verifies ownerEmail doesn't already own a clinic.
 * 2. Creates the Clinic document in clinic-service.
 * 3. Creates the Clinic Admin user account in auth-service with role: 'clinic_admin' and clinicId.
 */
export const registerNewClinic = async (payload) => {
  const {
    clinicName,
    ownerName,
    ownerEmail,
    password,
    phone,
    city,
    state,
    address,
  } = payload;

  if (!clinicName || !ownerName || !ownerEmail || !password || !phone) {
    throw new AppError('Clinic name, doctor name, email, phone, and password are required', 400);
  }

  const cleanEmail = ownerEmail.toLowerCase().trim();

  // Check if clinic already registered with this email
  const existingClinic = await clinicRepo.findClinicByEmail(cleanEmail);
  if (existingClinic) {
    throw new AppError('A clinic is already registered under this email address', 409);
  }

  // 1. Create Clinic Document
  const newClinic = await clinicRepo.createClinic({
    name: clinicName.trim(),
    ownerName: ownerName.trim(),
    ownerEmail: cleanEmail,
    phone: String(phone).trim(),
    address: {
      street: address || '',
      city: city || '',
      state: state || '',
    },
    subscription: {
      plan: 'GROWTH',
      status: 'ACTIVE',
      billingCycle: 'monthly',
      currency: 'INR',
      trialEndsAt: getTwoMonthsExpiry(), // 2-month Free Trial on Growth Package
      currentPeriodStart: new Date(),
      currentPeriodEnd: getTwoMonthsExpiry(),
      nextBillingAmount: 3999,
      maxDoctors: 5,
      maxPatients: -1,
      maxStaff: 20,
      smsCreditsLimit: 1000,
      smsCreditsUsed: 0,
    },
  });

  // 2. Inter-Service Call: Register Clinic Owner in auth-service
  let authUserId = null;
  try {
    const authRes = await axios.post(`${AUTH_SERVICE_URL}/register`, {
      name: ownerName.trim(),
      email: cleanEmail,
      password: password,
      role: 'clinic_admin',
      clinicId: String(newClinic._id),
      clinicName: newClinic.name,
    }, { timeout: 7000 });

    if (authRes.data?.data) {
      authUserId = authRes.data.data._id || authRes.data.data.id;
    }
  } catch (err) {
    console.error('[clinic-service] Error creating auth-service account:', err.message);
    // Note: In case auth-service fails, we can log and proceed or rollback
  }

  if (authUserId) {
    await clinicRepo.updateClinicById(newClinic._id, { ownerUserId: String(authUserId) });
  }

  return await clinicRepo.findClinicById(newClinic._id);
};

export const getClinicProfile = async (clinicId) => {
  await clinicRepo.expireSubscriptions();
  const clinic = await clinicRepo.findClinicById(clinicId);
  if (!clinic) {
    throw new AppError('Clinic not found', 404);
  }
  return clinic;
};

export const updateClinicProfile = async (clinicId, updateData) => {
  // Prevent direct mutation of subscription via general update
  delete updateData.subscription;
  delete updateData.ownerUserId;

  const updated = await clinicRepo.updateClinicById(clinicId, updateData);
  if (!updated) {
    throw new AppError('Clinic not found', 404);
  }
  return updated;
};

const fetchClinicUsageCounts = async (clinicId, authToken = null) => {
  const headers = authToken ? { Authorization: authToken } : {};
  const doctorServiceUrl = process.env.DOCTOR_SERVICE_URL || 'http://127.0.0.1:5003/api/doctors';
  const patientServiceUrl = process.env.PATIENT_SERVICE_URL || 'http://127.0.0.1:5002/api/patients';

  const [doctorCount, patientCount] = await Promise.all([
    axios
      .get(`${doctorServiceUrl}?clinicId=${encodeURIComponent(String(clinicId))}&limit=1`, { headers, timeout: 2500 })
      .then((res) => res.data?.meta?.total ?? (Array.isArray(res.data?.data) ? res.data.data.length : 0))
      .catch(() => 0),
    axios
      .get(`${patientServiceUrl}?clinicId=${encodeURIComponent(String(clinicId))}&limit=1`, { headers, timeout: 2500 })
      .then((res) => res.data?.meta?.total ?? (Array.isArray(res.data?.data) ? res.data.data.length : 0))
      .catch(() => 0),
  ]);

  return { doctorCount, patientCount };
};

/**
 * Super-Admin endpoints
 */
export const listAllClinics = async ({ page = 1, limit = 20, plan, status, search, authToken = null }) => {
  const plans = ['ALL', 'TRIAL', 'STARTER', 'GROWTH', 'PRO', 'ENTERPRISE'];
  const statuses = ['ALL', 'ACTIVE', 'PAST_DUE', 'CANCELLED', 'EXPIRED'];
  if (plan && !plans.includes(plan)) {
    throw new AppError(`plan must be one of: ${plans.join(', ')}`, 400);
  }
  if (status && !statuses.includes(status)) {
    throw new AppError(`status must be one of: ${statuses.join(', ')}`, 400);
  }
  if (search !== undefined && typeof search !== 'string') {
    throw new AppError('search must be a string', 400);
  }
  await clinicRepo.expireSubscriptions();
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const query = {};
  if (plan && plan !== 'ALL') query['subscription.plan'] = plan;
  if (status && status !== 'ALL') query['subscription.status'] = status;
  if (search) {
    const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { name: { $regex: safeSearch, $options: 'i' } },
      { ownerEmail: { $regex: safeSearch, $options: 'i' } },
      { phone: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const { clinics, total } = await clinicRepo.getAllClinicsPaginated({
    query,
    limit: limitNum,
    skip,
  });

  const enrichedClinics = await Promise.all(
    clinics.map(async (clinic) => {
      const { doctorCount, patientCount } = await fetchClinicUsageCounts(clinic._id, authToken);
      return {
        ...clinic,
        doctorCount,
        patientCount,
        stats: {
          doctors: doctorCount,
          patients: patientCount,
        },
      };
    })
  );

  return {
    clinics: enrichedClinics,
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  };
};

export const getClinicDetailsForAdmin = async (clinicId, authToken = null) => {
  const clinic = await getClinicProfile(clinicId);
  const { doctorCount, patientCount } = await fetchClinicUsageCounts(clinic._id, authToken);
  return {
    ...clinic,
    doctorCount,
    patientCount,
    stats: {
      doctors: doctorCount,
      patients: patientCount,
    },
  };
};

export const toggleClinicStatus = async (clinicId, isActive) => {
  const updated = await clinicRepo.updateClinicById(clinicId, { isActive });
  if (!updated) {
    throw new AppError('Clinic not found', 404);
  }
  return updated;
};

export const updateClinicSubscription = async (clinicId, changes) => {
  const allowedFields = new Set(['plan', 'status', 'trialEndsAt', 'currentPeriodEnd']);
  const keys = Object.keys(changes || {});
  if (keys.length === 0 || keys.some((key) => !allowedFields.has(key))) {
    throw new AppError('Provide only plan, status, trialEndsAt, or currentPeriodEnd', 400);
  }

  const subscription = {};
  if (Object.hasOwn(changes, 'plan')) {
    const availablePlans = ['TRIAL', 'STARTER', 'GROWTH', 'PRO', 'ENTERPRISE'];
    if (!availablePlans.includes(changes.plan)) {
      throw new AppError(`plan must be one of: ${availablePlans.join(', ')}`, 400);
    }
    subscription['subscription.plan'] = changes.plan;
    if (changes.plan === 'TRIAL' && !Object.hasOwn(changes, 'trialEndsAt')) {
      subscription['subscription.trialEndsAt'] = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    } else if (changes.plan === 'TRIAL' && changes.trialEndsAt === null) {
      throw new AppError('trialEndsAt is required when the plan is TRIAL', 400);
    } else if (changes.plan !== 'TRIAL' && !Object.hasOwn(changes, 'trialEndsAt')) {
      subscription['subscription.trialEndsAt'] = null;
    }
  }

  if (Object.hasOwn(changes, 'status')) {
    const statuses = ['ACTIVE', 'PAST_DUE', 'CANCELLED', 'EXPIRED'];
    if (!statuses.includes(changes.status)) {
      throw new AppError(`status must be one of: ${statuses.join(', ')}`, 400);
    }
    subscription['subscription.status'] = changes.status;
  }

  for (const field of ['trialEndsAt', 'currentPeriodEnd']) {
    if (!Object.hasOwn(changes, field)) continue;
    const value = changes[field];
    if (value === null) {
      subscription[`subscription.${field}`] = null;
      continue;
    }
    const date = new Date(value);
    if (typeof value !== 'string' || Number.isNaN(date.getTime())) {
      throw new AppError(`${field} must be a valid ISO date or null`, 400);
    }
    subscription[`subscription.${field}`] = date;
  }

  const updated = await clinicRepo.updateClinicById(clinicId, subscription);
  if (!updated) {
    throw new AppError('Clinic not found', 404);
  }
  return updated;
};

export const getPlatformMetrics = async () => {
  await clinicRepo.expireSubscriptions();
  return await clinicRepo.getPlatformStats();
};

const PLAN_LIMITS = {
  TRIAL: { maxDoctors: 3, maxStaff: 5, maxPatients: 300, smsCredits: 100 },
  STARTER: { maxDoctors: 1, maxStaff: 5, maxPatients: 300, smsCredits: 100 },
  GROWTH: { maxDoctors: 5, maxStaff: 20, maxPatients: -1, smsCredits: 1000 },
  PRO: { maxDoctors: 20, maxStaff: 50, maxPatients: -1, smsCredits: 2000 },
  ENTERPRISE: { maxDoctors: 999, maxStaff: 999, maxPatients: -1, smsCredits: 5000 },
};

/**
 * 🛡️ Check Clinic Entitlement & Subscription Status
 * Used by other microservices to enforce plan limits and active status
 */
export const checkClinicEntitlement = async (clinicId, resourceType = null) => {
  await clinicRepo.expireSubscriptions();

  const clinic = await clinicRepo.findClinicById(clinicId);
  if (!clinic) {
    return {
      allowed: false,
      reason: 'Clinic tenant does not exist',
      statusCode: 404,
    };
  }

  if (!clinic.isActive) {
    return {
      allowed: false,
      reason: 'Clinic account is currently suspended by platform administration',
      statusCode: 403,
    };
  }

  const sub = clinic.subscription || {};
  const status = sub.status || 'EXPIRED';
  const plan = sub.plan || 'TRIAL';

  if (status !== 'ACTIVE') {
    return {
      allowed: false,
      reason: `Clinic subscription is ${status}. Please renew or upgrade your subscription plan to continue.`,
      statusCode: 403,
      plan,
      status,
    };
  }

  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.TRIAL;
  const maxDoctors = sub.maxDoctors || limits.maxDoctors;
  const maxStaff = sub.maxStaff || limits.maxStaff;

  return {
    allowed: true,
    clinicId: clinic._id,
    clinicName: clinic.name,
    plan,
    status,
    maxDoctors,
    maxStaff,
    trialEndsAt: sub.trialEndsAt,
    currentPeriodEnd: sub.currentPeriodEnd,
  };
};

/**
 * 💳 Self-Service Plan Upgrade (Clinic Admin)
 */
export const upgradeClinicPlan = async (clinicId, newPlan) => {
  const availablePlans = ['STARTER', 'GROWTH', 'PRO', 'ENTERPRISE'];
  if (!availablePlans.includes(newPlan)) {
    throw new AppError(`Valid upgrade plans are: ${availablePlans.join(', ')}`, 400);
  }

  const limits = PLAN_LIMITS[newPlan];
  const nextPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30-day billing cycle

  const updateFields = {
    'subscription.plan': newPlan,
    'subscription.status': 'ACTIVE',
    'subscription.trialEndsAt': null,
    'subscription.currentPeriodEnd': nextPeriodEnd,
    'subscription.maxDoctors': limits.maxDoctors,
    'subscription.maxStaff': limits.maxStaff,
  };

  const updated = await clinicRepo.updateClinicById(clinicId, updateFields);
  if (!updated) {
    throw new AppError('Clinic not found', 404);
  }
  return updated;
};

/**
 * 🔔 SaaS Payment Webhook Handler (Stripe / Razorpay compatible)
 */
export const processBillingWebhook = async (webhookPayload) => {
  const { event, clinicId, plan, status } = webhookPayload || {};

  if (!clinicId) {
    throw new AppError('Webhook event must include clinicId', 400);
  }

  const clinic = await clinicRepo.findClinicById(clinicId);
  if (!clinic) {
    throw new AppError(`Clinic with ID ${clinicId} not found for webhook`, 404);
  }

  let updateFields = {};

  switch (event) {
    case 'subscription.created':
    case 'subscription.renewed':
    case 'invoice.payment_succeeded': {
      const selectedPlan = plan || clinic.subscription?.plan || 'STARTER';
      const limits = PLAN_LIMITS[selectedPlan] || PLAN_LIMITS.STARTER;
      updateFields = {
        'subscription.plan': selectedPlan,
        'subscription.status': 'ACTIVE',
        'subscription.trialEndsAt': null,
        'subscription.currentPeriodEnd': new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        'subscription.maxDoctors': limits.maxDoctors,
        'subscription.maxStaff': limits.maxStaff,
      };
      break;
    }
    case 'invoice.payment_failed':
    case 'subscription.past_due': {
      updateFields = { 'subscription.status': 'PAST_DUE' };
      break;
    }
    case 'subscription.cancelled': {
      updateFields = { 'subscription.status': 'CANCELLED' };
      break;
    }
    case 'subscription.expired': {
      updateFields = { 'subscription.status': 'EXPIRED' };
      break;
    }
    default:
      if (status) {
        updateFields['subscription.status'] = status;
      }
      if (plan && PLAN_LIMITS[plan]) {
        updateFields['subscription.plan'] = plan;
        updateFields['subscription.maxDoctors'] = PLAN_LIMITS[plan].maxDoctors;
        updateFields['subscription.maxStaff'] = PLAN_LIMITS[plan].maxStaff;
      }
      break;
  }

  return await clinicRepo.updateClinicById(clinicId, updateFields);
};

export const getDashboardStats = async (clinicId, authToken) => {
  const headers = authToken ? { Authorization: authToken } : {};
  let totalPatients = 0;
  let todayAppointments = 0;
  let queueCount = 0;
  let monthlyRevenue = 0;
  let pendingBillsCount = 0;
  let pendingBillsAmount = 0;
  let recentActivities = [];

  const todayStr = new Date().toISOString().split('T')[0];
  const patientServiceUrl = process.env.PATIENT_SERVICE_URL || 'http://127.0.0.1:5002/api/patients';
  const appointmentServiceUrl = process.env.APPOINTMENT_SERVICE_URL || 'http://127.0.0.1:5004/api/appointments';
  const queueServiceUrl = process.env.QUEUE_SERVICE_URL || 'http://127.0.0.1:5011/api/queue';
  const invoiceServiceUrl = process.env.INVOICE_SERVICE_URL || 'http://127.0.0.1:5010/api/invoices';

  // 1. Fetch Patients
  try {
    const res = await axios.get(`${patientServiceUrl}?limit=1`, { headers, timeout: 3000 });
    totalPatients = res.data?.meta?.total ?? res.data?.total ?? (Array.isArray(res.data?.data) ? res.data.data.length : 0);
  } catch (err) {
    console.warn('[dashboard] Failed fetching patients count:', err.message);
  }

  // 2. Fetch Appointments Today
  try {
    const res = await axios.get(`${appointmentServiceUrl}/stats/today`, { headers, timeout: 3000 });
    const statsData = res.data?.data || res.data;
    todayAppointments = statsData?.scheduled || statsData?.total || statsData?.count || 0;
  } catch (err) {
    try {
      const res = await axios.get(`${appointmentServiceUrl}?date=${todayStr}`, { headers, timeout: 3000 });
      todayAppointments = res.data?.meta?.total ?? (Array.isArray(res.data?.data) ? res.data.data.length : 0);
    } catch (e2) {
      console.warn('[dashboard] Failed fetching today appointments:', e2.message);
    }
  }

  // 3. Fetch Queue Count (Waiting + In Consultation)
  try {
    const res = await axios.get(`${queueServiceUrl}?date=${todayStr}`, { headers, timeout: 3000 });
    const queueList = Array.isArray(res.data?.data) ? res.data.data : [];
    queueCount = queueList.filter(t => ['WAITING', 'IN_CONSULTATION'].includes(t.status)).length;
  } catch (err) {
    console.warn('[dashboard] Failed fetching queue count:', err.message);
  }

  // 4. Fetch Invoices (monthly revenue & pending bills)
  try {
    const res = await axios.get(`${invoiceServiceUrl}?limit=500`, { headers, timeout: 3000 });
    const invoices = Array.isArray(res.data?.data) ? res.data.data : [];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    for (const inv of invoices) {
      const invDate = new Date(inv.paymentDate || inv.createdAt || inv.invoiceDate);
      if (inv.status === 'Paid') {
        if (invDate.getMonth() === currentMonth && invDate.getFullYear() === currentYear) {
          monthlyRevenue += Number(inv.totalAmount || 0);
        }
      } else if (inv.status === 'Pending' || inv.status === 'Overdue') {
        pendingBillsCount += 1;
        pendingBillsAmount += Number(inv.totalAmount || 0);
      }
    }
  } catch (err) {
    console.warn('[dashboard] Failed fetching invoices:', err.message);
  }

  recentActivities = [
    { type: 'SYSTEM', description: 'Clinic dashboard metrics refreshed', timestamp: new Date() }
  ];

  return {
    totalPatients,
    todayAppointments,
    queueCount,
    monthlyRevenue: Math.round(monthlyRevenue * 100) / 100,
    pendingBillsCount,
    pendingBillsAmount: Math.round(pendingBillsAmount * 100) / 100,
    recentActivities
  };
};


