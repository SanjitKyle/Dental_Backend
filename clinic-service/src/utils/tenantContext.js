import AppError from './AppError.js';

/**
 * Resolves and validates the scoped clinicId for multi-tenant isolation.
 * Non-super_admin users are strictly locked to req.user.clinicId.
 */
export const resolveScopedClinic = (req) => {
  const tokenClinicId = req.clinicId ? String(req.clinicId) : null;
  const requestedClinicId = req.query?.clinicId || req.body?.clinicId || null;

  if (req.userRole === 'super_admin') {
    const clinicId = requestedClinicId ? String(requestedClinicId) : tokenClinicId;
    if (!clinicId) {
      throw new AppError('Clinic ID is required', 400);
    }
    return {
      clinicId,
      clinicName: req.body?.clinicName || req.clinicName || '',
    };
  }

  if (!tokenClinicId) {
    throw new AppError('Forbidden: No clinic association found in token', 403);
  }

  if (requestedClinicId && String(requestedClinicId) !== tokenClinicId) {
    throw new AppError('Forbidden: Cannot access or modify records for another clinic', 403);
  }

  return {
    clinicId: tokenClinicId,
    clinicName: req.clinicName || req.body?.clinicName || '',
  };
};

export const escapeRegex = (str) => String(str).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getDoctorScopeIds = (req) => {
  const ids = [
    req.user?.doctorId,
    req.user?._id,
    req.user?.userId,
    req.user?.id,
    req.userId,
  ]
    .filter(Boolean)
    .map(String);
  return [...new Set(ids)];
};
