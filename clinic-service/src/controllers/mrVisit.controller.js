import MedicalRepresentative from '../models/MedicalRepresentative.model.js';
import MRVisit from '../models/MRVisit.model.js';
import AppError from '../utils/AppError.js';
import { resolveScopedClinic, escapeRegex, getDoctorScopeIds } from '../utils/tenantContext.js';

const VALID_VISIT_STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

export const listMRVisits = async (req, res, next) => {
  try {
    const { clinicId } = resolveScopedClinic(req);
    const { mrId, doctorId, status, purpose, search } = req.query;

    const filter = { clinicId };

    if (mrId) filter.mrId = mrId;
    if (req.userRole === 'doctor') {
      const doctorIds = getDoctorScopeIds(req);
      filter.doctorId = doctorIds.length > 0 ? { $in: doctorIds } : '__no_doctor_id__';
    } else if (doctorId) {
      filter.doctorId = String(doctorId);
    }
    if (status && status !== 'ALL') filter.status = status;
    if (purpose && purpose !== 'ALL') filter.purpose = purpose;

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { mrName: regex },
        { companyName: regex },
        { doctorName: regex },
        { discussionNotes: regex },
        { 'samplesGiven.productName': regex },
      ];
    }

    const visits = await MRVisit.find(filter)
      .sort({ visitDate: -1, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: visits,
    });
  } catch (err) {
    next(err);
  }
};

export const createMRVisit = async (req, res, next) => {
  try {
    const { clinicId, clinicName } = resolveScopedClinic(req);
    const { mrId } = req.body;

    if (!mrId) {
      return next(new AppError('mrId is required', 400));
    }

    const rep = await MedicalRepresentative.findOne({ _id: mrId, clinicId }).lean();
    if (!rep) {
      return next(new AppError('Medical Representative not found for this clinic', 404));
    }

    const payload = {
      ...req.body,
      mrId: rep._id,
      mrName: req.body.mrName || rep.name,
      companyName: req.body.companyName || rep.companyName,
      clinicId,
      clinicName: req.body.clinicName || clinicName,
    };

    if (req.userRole === 'doctor' && !payload.doctorId) {
      const doctorIds = getDoctorScopeIds(req);
      if (doctorIds.length > 0) payload.doctorId = doctorIds[0];
      if (!payload.doctorName && req.user?.name) {
        payload.doctorName = req.user.name;
      }
    }

    const createdVisit = await MRVisit.create(payload);

    res.status(201).json({
      success: true,
      data: createdVisit,
    });
  } catch (err) {
    next(err);
  }
};

export const updateMRVisit = async (req, res, next) => {
  try {
    const { clinicId } = resolveScopedClinic(req);
    const { id } = req.params;

    const updateData = { ...req.body };
    delete updateData.clinicId;

    if (updateData.mrId) {
      const rep = await MedicalRepresentative.findOne({ _id: updateData.mrId, clinicId }).lean();
      if (!rep) {
        return next(new AppError('Medical Representative not found for this clinic', 404));
      }
      if (!updateData.mrName) updateData.mrName = rep.name;
      if (!updateData.companyName) updateData.companyName = rep.companyName;
    }

    const updatedVisit = await MRVisit.findOneAndUpdate(
      { _id: id, clinicId },
      { $set: updateData },
      { new: true, runValidators: true }
    ).lean();

    if (!updatedVisit) {
      return next(new AppError('MR Visit not found for this clinic', 404));
    }

    res.status(200).json({
      success: true,
      data: updatedVisit,
    });
  } catch (err) {
    next(err);
  }
};

export const updateMRVisitStatus = async (req, res, next) => {
  try {
    const { clinicId } = resolveScopedClinic(req);
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !VALID_VISIT_STATUSES.includes(status)) {
      return next(new AppError(`status must be one of: ${VALID_VISIT_STATUSES.join(', ')}`, 400));
    }

    const updatedVisit = await MRVisit.findOneAndUpdate(
      { _id: id, clinicId },
      { $set: { status } },
      { new: true, runValidators: true }
    ).lean();

    if (!updatedVisit) {
      return next(new AppError('MR Visit not found for this clinic', 404));
    }

    res.status(200).json({
      success: true,
      data: updatedVisit,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteMRVisit = async (req, res, next) => {
  try {
    const { clinicId } = resolveScopedClinic(req);
    const { id } = req.params;

    const deleted = await MRVisit.findOneAndDelete({ _id: id, clinicId }).lean();
    if (!deleted) {
      return next(new AppError('MR Visit not found for this clinic', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Deleted',
    });
  } catch (err) {
    next(err);
  }
};
