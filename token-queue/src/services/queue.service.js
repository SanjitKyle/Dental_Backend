import * as queueRepo from '../repository/queue.repository.js';
import * as patientClient from '../clients/patientService.client.js';
import AppError from '../utils/AppError.js';

export const issueToken = async (payload, issuedByUserId, authToken = null, clinicId = null, clinicName = null) => {
  const {
    patientId,
    patientName,
    phone,
    email,
    age,
    gender,
    blood_group,
    address,
    doctorId,
    doctorName,
    service,
    appointmentId,
    tokenType,
    priority = 'NORMAL',
    notes,
    date
  } = payload;

  if (!doctorId || !doctorName) {
    throw new AppError('Doctor ID and Doctor Name are required', 400);
  }

  const effectiveClinicId = clinicId || payload.clinicId;
  if (!effectiveClinicId) {
    throw new AppError('Clinic ID is required to issue a token', 400);
  }

  let finalPatientId = patientId;
  let finalPatientName = patientName || 'Walk-in Patient';
  let finalPhone = phone ? String(phone) : '';

  // 1. Service-to-Service check or auto-create if missing
  if (finalPatientId) {
    try {
      const existingPatient = await patientClient.getPatientById(finalPatientId, authToken);
      if (existingPatient) {
        finalPatientName = existingPatient.full_name || existingPatient.name || finalPatientName;
        finalPhone = existingPatient.phone ? String(existingPatient.phone) : finalPhone;
      }
    } catch (err) {
      console.warn(`[token-queue] Warning fetching patient ${finalPatientId}:`, err.message);
    }
  } else {
    // Walk-in without patientId: Auto-register in patient-service
    const cleanName = patientName ? String(patientName).trim() : 'Walk-in Patient';
    const cleanPhone = phone ? String(phone).trim() : '';

    if (!cleanPhone) {
      throw new AppError('Please provide either patientId OR contact phone number for walk-in', 400);
    }

    try {
      const newPatientPayload = {
        full_name: cleanName,
        phone: cleanPhone,
        email: email ? String(email).trim().toLowerCase() : `walkin_${Date.now()}@clinic.local`,
        age: age ? String(age) : undefined,
        gender: gender || 'Male',
        blood_group: blood_group || undefined,
        address: address || '',
        note: notes || 'Registered via Queue Token Walk-in',
        clinicId: String(effectiveClinicId)
      };

      const createdPatient = await patientClient.createPatient(newPatientPayload, authToken);
      finalPatientId = createdPatient._id || createdPatient.id;
      finalPatientName = createdPatient.full_name || cleanName;
      finalPhone = createdPatient.phone ? String(createdPatient.phone) : cleanPhone;
    } catch (err) {
      console.error('[token-queue] Failed to auto-register patient via patient-service:', err.message);
      // Fallback patient ID
      finalPatientId = `walkin_${Date.now()}`;
    }
  }

  // 2. Generate Daily Sequential Queue Token Number per (clinicId, doctorId, date)
  const today = date || new Date().toISOString().split('T')[0];
  const nextTokenNumber = await queueRepo.getNextTokenNumber(today, doctorId, effectiveClinicId);

  let prefix = 'T';
  const pUpper = (priority || '').toUpperCase();
  const tUpper = (tokenType || '').toUpperCase();

  if (pUpper === 'EMERGENCY' || tUpper === 'EMERGENCY') {
    prefix = 'EM';
  } else if (pUpper === 'URGENT') {
    prefix = 'UR';
  } else if (tUpper === 'APPOINTMENT') {
    prefix = 'APT';
  }

  const tokenCode = `${prefix}-${String(nextTokenNumber).padStart(2, '0')}`;

  const resolvedTokenType = ['APPOINTMENT', 'WALK_IN', 'EMERGENCY'].includes(tUpper)
    ? tUpper
    : (pUpper === 'EMERGENCY' ? 'EMERGENCY' : 'WALK_IN');

  // 3. Save Queue Token in Database
  const tokenRecord = await queueRepo.createToken({
    clinicId: String(effectiveClinicId),
    clinicName: clinicName || '',
    tokenNumber: nextTokenNumber,
    tokenCode,
    date: today,
    queueDate: today,
    patientId: String(finalPatientId),
    patientName: finalPatientName,
    patientPhone: finalPhone,
    doctorId,
    doctorName,
    appointmentId: appointmentId || null,
    tokenType: resolvedTokenType,
    service: service || 'General Consultation',
    priority: pUpper || 'NORMAL',
    status: 'WAITING',
    notes: notes || '',
    issuedBy: issuedByUserId || null,
  });

  return tokenRecord;
};

export const getLiveQueue = async ({ doctorId, date, clinicId, userRole }) => {
  const queueDate = date || new Date().toISOString().split('T')[0];
  const statusList = ['WAITING', 'IN_CONSULTATION'];

  let resolvedClinicId = clinicId ? String(clinicId) : null;
  if (!resolvedClinicId && userRole !== 'super_admin') {
    resolvedClinicId = '__unauthorized_no_clinic__';
  }

  return await queueRepo.getLiveQueue({
    queueDate,
    doctorId,
    statusList,
    clinicId: resolvedClinicId,
  });
};

export const changeTokenStatus = async (tokenId, newStatus, clinicId = null, userRole = null) => {
  const validStatuses = ['WAITING', 'IN_CONSULTATION', 'COMPLETED', 'SKIPPED', 'CANCELLED'];
  if (!validStatuses.includes(newStatus)) {
    throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
  }

  const token = await queueRepo.findTokenById(tokenId);
  if (!token) {
    throw new AppError('Queue token not found', 404);
  }

  if (clinicId && userRole !== 'super_admin' && token.clinicId && String(token.clinicId) !== String(clinicId)) {
    throw new AppError('Forbidden: Cannot update token from another clinic', 403);
  }

  const updateFields = { status: newStatus };

  if (newStatus === 'IN_CONSULTATION' && !token.calledAt) {
    updateFields.calledAt = new Date();
  } else if (newStatus === 'COMPLETED' && !token.completedAt) {
    updateFields.completedAt = new Date();
  }

  return await queueRepo.updateTokenStatus(tokenId, updateFields);
};

export const getTokens = async ({ page = 1, limit = 20, doctorId, status, date, clinicId, userRole }) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const query = {};

  if (clinicId) {
    query.clinicId = String(clinicId);
  } else if (userRole !== 'super_admin') {
    query.clinicId = '__unauthorized_no_clinic__';
  }

  if (doctorId) query.doctorId = doctorId;
  if (status && status !== 'ALL') query.status = status;
  if (date) query.$or = [{ date }, { queueDate: date }];

  const { tokens, total } = await queueRepo.getAllTokensPaginated({
    query,
    limit: limitNum,
    skip,
  });

  return {
    tokens,
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  };
};
