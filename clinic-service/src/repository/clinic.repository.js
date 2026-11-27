import Clinic from '../models/Clinic.model.js';

export const createClinic = async (clinicData) => {
  const clinic = new Clinic(clinicData);
  return await clinic.save();
};

export const findClinicById = async (id) => {
  return await Clinic.findById(id).lean();
};

export const findClinicByEmail = async (ownerEmail) => {
  return await Clinic.findOne({ ownerEmail: ownerEmail.toLowerCase().trim() }).lean();
};

export const updateClinicById = async (id, updateFields) => {
  return await Clinic.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).lean();
};

export const getAllClinicsPaginated = async ({ query, limit = 20, skip = 0 }) => {
  const [clinics, total] = await Promise.all([
    Clinic.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Clinic.countDocuments(query),
  ]);

  return { clinics, total };
};

export const getPlatformStats = async () => {
  const [summary] = await Clinic.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        active: { $sum: { $cond: ['$isActive', 1, 0] } },
        trial: { $sum: { $cond: [{ $eq: ['$subscription.plan', 'TRIAL'] }, 1, 0] } },
        starter: { $sum: { $cond: [{ $eq: ['$subscription.plan', 'STARTER'] }, 1, 0] } },
        growth: { $sum: { $cond: [{ $eq: ['$subscription.plan', 'GROWTH'] }, 1, 0] } },
        pro: { $sum: { $cond: [{ $eq: ['$subscription.plan', 'PRO'] }, 1, 0] } },
        enterprise: { $sum: { $cond: [{ $eq: ['$subscription.plan', 'ENTERPRISE'] }, 1, 0] } },
        activeSubscriptions: { $sum: { $cond: [{ $eq: ['$subscription.status', 'ACTIVE'] }, 1, 0] } },
        pastDue: { $sum: { $cond: [{ $eq: ['$subscription.status', 'PAST_DUE'] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ['$subscription.status', 'CANCELLED'] }, 1, 0] } },
        expired: { $sum: { $cond: [{ $eq: ['$subscription.status', 'EXPIRED'] }, 1, 0] } },
      },
    },
  ]);

  if (!summary) {
    return { total: 0, active: 0, trial: 0, starter: 0, growth: 0, pro: 0, enterprise: 0, activeSubscriptions: 0, pastDue: 0, cancelled: 0, expired: 0 };
  }
  const { _id, ...stats } = summary;
  return stats;
};

export const expireSubscriptions = async (now = new Date()) => {
  return Clinic.updateMany(
    {
      'subscription.status': 'ACTIVE',
      $or: [
        {
          'subscription.plan': 'TRIAL',
          'subscription.trialEndsAt': { $lte: now },
        },
        {
          'subscription.plan': { $ne: 'TRIAL' },
          'subscription.currentPeriodEnd': { $lte: now },
        },
      ],
    },
    { $set: { 'subscription.status': 'EXPIRED' } }
  );
};
