import MedicalRepresentative from '../models/MedicalRepresentative.model.js';
import MRVisit from '../models/MRVisit.model.js';
import AppError from '../utils/AppError.js';
import { resolveScopedClinic, escapeRegex, getDoctorScopeIds } from '../utils/tenantContext.js';

export const listMedicalReps = async (req, res, next) => {
  try {
    const { clinicId } = resolveScopedClinic(req);
    const { status, search } = req.query;

    const filter = { clinicId };

    if (req.userRole === 'doctor') {
      const doctorIds = getDoctorScopeIds(req);
      filter.assignedDoctorId = doctorIds.length > 0 ? { $in: doctorIds } : '__no_doctor_id__';
    }

    if (status && status !== 'ALL') {
      filter.status = status;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { name: regex },
        { companyName: regex },
        { phone: regex },
        { territory: regex },
        { productsOrBrands: regex },
      ];
    }

    const reps = await MedicalRepresentative.find(filter).sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      data: reps,
    });
  } catch (err) {
    next(err);
  }
};

export const createMedicalRep = async (req, res, next) => {
  try {
    const { clinicId, clinicName } = resolveScopedClinic(req);

    const payload = {
      ...req.body,
      clinicId,
      clinicName: req.body.clinicName || clinicName,
    };

    if (req.userRole === 'doctor' && !payload.assignedDoctorId) {
      const doctorIds = getDoctorScopeIds(req);
      if (doctorIds.length > 0) payload.assignedDoctorId = doctorIds[0];
      if (!payload.assignedDoctorName && req.user?.name) {
        payload.assignedDoctorName = req.user.name;
      }
    }

    if (typeof payload.productsOrBrands === 'string') {
      payload.productsOrBrands = payload.productsOrBrands
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const createdRep = await MedicalRepresentative.create(payload);

    res.status(201).json({
      success: true,
      data: createdRep,
    });
  } catch (err) {
    next(err);
  }
};

export const updateMedicalRep = async (req, res, next) => {
  try {
    const { clinicId } = resolveScopedClinic(req);
    const { id } = req.params;

    const updateData = { ...req.body };
    delete updateData.clinicId;

    if (typeof updateData.productsOrBrands === 'string') {
      updateData.productsOrBrands = updateData.productsOrBrands
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const updatedRep = await MedicalRepresentative.findOneAndUpdate(
      { _id: id, clinicId },
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    if (!updatedRep) {
      return next(new AppError('Medical Representative not found for this clinic', 404));
    }

    res.status(200).json({
      success: true,
      data: updatedRep,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteMedicalRep = async (req, res, next) => {
  try {
    const { clinicId } = resolveScopedClinic(req);
    const { id } = req.params;

    const deleted = await MedicalRepresentative.findOneAndDelete({ _id: id, clinicId }).lean();
    if (!deleted) {
      return next(new AppError('Medical Representative not found for this clinic', 404));
    }

    // Clean up associated visits for this MR within the same clinic
    await MRVisit.deleteMany({ mrId: id, clinicId });

    res.status(200).json({
      success: true,
      message: 'Deleted',
    });
  } catch (err) {
    next(err);
  }
};
