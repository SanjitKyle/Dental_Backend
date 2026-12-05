import * as enquiryRepo from '../repository/enquiry.repository.js';
import AppError from '../utils/AppError.js';
import axios from 'axios';
import { ENQUIRY_ENTRY_TYPES, ENQUIRY_SOURCES } from '../models/enquiry.model.js';

export const createEnquiry = async (data, userId = null, clinicId = null, clinicName = null, userName = null) => {
    if (!data.name || !data.name.trim()) {
        throw new AppError('Name is required', 400);
    }
    if (!data.phone || !data.phone.trim()) {
        throw new AppError('Phone number is required', 400);
    }

    const effectiveClinicId = clinicId || data.clinicId || data.clinic_id || null;

    const resolvedSource = data.source || (data.entryType && ENQUIRY_SOURCES.includes(data.entryType) ? data.entryType : 'Website');
    const resolvedEntryType = data.entryType || (
        resolvedSource === 'Instagram/Social'
            ? 'Social Media'
            : (ENQUIRY_ENTRY_TYPES.includes(resolvedSource) ? resolvedSource : 'Website')
    );

    const rawInternalNote = data.internalNote !== undefined ? data.internalNote : (data.internal_notes || '');
    const internalNote = typeof rawInternalNote === 'string' ? rawInternalNote.trim() : String(rawInternalNote || '').trim();

    let internalNoteUpdatedAt = null;
    if (data.internalNoteUpdatedAt) {
        const parsedDate = new Date(data.internalNoteUpdatedAt);
        if (Number.isNaN(parsedDate.getTime())) {
            throw new AppError('internalNoteUpdatedAt must be a valid date', 400);
        }
        internalNoteUpdatedAt = parsedDate;
    } else if (internalNote) {
        internalNoteUpdatedAt = new Date();
    }

    const internalNoteUpdatedBy = internalNote
        ? String(userName || data.internalNoteUpdatedBy || userId || '').trim()
        : String(data.internalNoteUpdatedBy || '').trim();

    const payload = {
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email ? data.email.trim().toLowerCase() : '',
        gender: data.gender || undefined,
        address: data.address || '',
        interestedService: data.interestedService || data.serviceRequested || 'General Consultation',
        serviceRequested: data.serviceRequested || data.interestedService || 'General Consultation',
        preferredDoctorId: data.preferredDoctorId || null,
        preferredDoctorName: data.preferredDoctorName || null,
        preferredDate: data.preferredDate || null,
        preferredTime: data.preferredTime || null,
        notes: data.notes || data.message || '',
        message: data.message || data.notes || '',
        internalNote,
        internal_notes: internalNote,
        internalNoteUpdatedAt,
        internalNoteUpdatedBy,
        source: resolvedSource,
        entryType: resolvedEntryType,
        priority: data.priority ? (data.priority.charAt(0).toUpperCase() + data.priority.slice(1).toLowerCase()) : 'Medium',
        status: data.status || 'NEW',
        followUpDate: data.followUpDate || null,
        clinicId: effectiveClinicId ? String(effectiveClinicId) : null,
        clinicName: clinicName || data.clinicName || '',
        createdBy: userId || 'public'
    };

    return await enquiryRepo.create(payload);
};

export const getEnquiries = async (query = {}, tenantInfo = {}) => {
    const {
        status,
        source,
        entryType,
        priority,
        search,
        startDate,
        endDate,
        page = 1,
        limit = 50
    } = query;

    const { clinicId, role } = tenantInfo;

    const filters = {};

    if (role === 'super_admin') {
        if (clinicId) filters.clinicId = String(clinicId);
    } else if (clinicId) {
        filters.clinicId = String(clinicId);
    } else {
        filters.clinicId = '__unauthorized_no_clinic__';
    }

    if (status) {
        if (status.toUpperCase() === 'NEW') filters.status = { $in: ['NEW', 'New'] };
        else if (status.toUpperCase() === 'IN_PROGRESS') filters.status = { $in: ['IN_PROGRESS', 'Contacted', 'Follow-up Needed', 'Appointment Booked'] };
        else if (status.toUpperCase() === 'CONVERTED') filters.status = { $in: ['CONVERTED', 'Converted'] };
        else if (status.toUpperCase() === 'LOST') filters.status = { $in: ['LOST', 'Lost', 'Closed'] };
        else filters.status = status;
    }
    if (source && source.toUpperCase() !== 'ALL') {
        filters.source = source;
    }
    if (entryType && entryType.toUpperCase() !== 'ALL') {
        filters.entryType = entryType;
    }
    if (priority && priority.toUpperCase() !== 'ALL') {
        const normPriority = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
        filters.priority = { $in: [normPriority, priority.toLowerCase(), priority.toUpperCase()] };
    }

    if (startDate || endDate) {
        filters.createdAt = {};
        if (startDate) filters.createdAt.$gte = new Date(startDate);
        if (endDate) filters.createdAt.$lte = new Date(endDate);
    }

    if (search) {
        filters.$or = [
            { name: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { interestedService: { $regex: search, $options: 'i' } },
            { internalNote: { $regex: search, $options: 'i' } },
            { internal_notes: { $regex: search, $options: 'i' } }
        ];
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    const [enquiries, total] = await Promise.all([
        enquiryRepo.findAll(filters, { skip, limit: parsedLimit, sort: { createdAt: -1 } }),
        enquiryRepo.countDocuments(filters)
    ]);

    return {
        enquiries,
        total,
        page: parsedPage,
        limit: parsedLimit,
        totalPages: Math.ceil(total / parsedLimit) || 1
    };
};

export const getEnquiryById = async (id, clinicId = null, role = null) => {
    const enquiry = await enquiryRepo.findById(id);
    if (!enquiry) {
        throw new AppError('Enquiry not found', 404);
    }
    if (role !== 'super_admin' && clinicId && enquiry.clinicId && String(enquiry.clinicId) !== String(clinicId)) {
        throw new AppError('Forbidden: Cannot access enquiry from another clinic', 403);
    }
    return enquiry;
};

export const updateEnquiry = async (id, updateData, userId, clinicId = null, role = null, token = null, userName = null) => {
    const existing = await getEnquiryById(id, clinicId, role);

    const isConverting = updateData.status && updateData.status.toUpperCase() === 'CONVERTED';
    if (isConverting && existing.status !== 'CONVERTED') {
        return await convertEnquiry(id, updateData, userId, token, clinicId, role);
    }

    const payload = {
        ...updateData,
        ...(updateData.serviceRequested ? { interestedService: updateData.serviceRequested } : {}),
        ...(updateData.message ? { notes: updateData.message } : {}),
        ...(updateData.priority ? { priority: updateData.priority.charAt(0).toUpperCase() + updateData.priority.slice(1).toLowerCase() } : {}),
        lastUpdatedBy: userId || 'system'
    };

    if (Object.hasOwn(updateData, 'internalNote') || Object.hasOwn(updateData, 'internal_notes')) {
        const rawNote = Object.hasOwn(updateData, 'internalNote') ? updateData.internalNote : updateData.internal_notes;
        const nextNote = typeof rawNote === 'string' ? rawNote.trim() : String(rawNote || '').trim();
        const prevNote = String(existing.internalNote ?? existing.internal_notes ?? '').trim();

        payload.internalNote = nextNote;
        payload.internal_notes = nextNote;

        if (nextNote !== prevNote) {
            payload.internalNoteUpdatedAt = new Date();
            payload.internalNoteUpdatedBy = String(userName || updateData.internalNoteUpdatedBy || userId || '').trim();
        }
    }

    return await enquiryRepo.updateById(id, payload);
};

export const updateInternalNote = async (id, noteData = {}, userId, userName = null, clinicId = null, role = null) => {
    await getEnquiryById(id, clinicId, role);

    if (noteData.internalNote === undefined) {
        throw new AppError('internalNote is required', 400);
    }

    const nextNote = typeof noteData.internalNote === 'string'
        ? noteData.internalNote.trim()
        : String(noteData.internalNote || '').trim();

    const updatedBy = String(userName || noteData.internalNoteUpdatedBy || userId || '').trim();

    return await enquiryRepo.updateById(id, {
        internalNote: nextNote,
        internal_notes: nextNote,
        internalNoteUpdatedAt: new Date(),
        internalNoteUpdatedBy: updatedBy,
        lastUpdatedBy: userId || 'system'
    });
};

export const updateStatus = async (enquiryId, statusOrBody, userId, clinicId = null, role = null, token = null) => {
    const existing = await getEnquiryById(enquiryId, clinicId, role);

    const status = typeof statusOrBody === 'string' ? statusOrBody : (statusOrBody?.status || null);
    const priority = typeof statusOrBody === 'object' ? (statusOrBody?.priority || null) : null;

    const isConverting = status && status.toUpperCase() === 'CONVERTED';
    if (isConverting && existing.status !== 'CONVERTED') {
        const convPayload = typeof statusOrBody === 'object' ? statusOrBody : {};
        return await convertEnquiry(enquiryId, convPayload, userId, token, clinicId, role);
    }

    const updateFields = {};
    if (status) updateFields.status = status;
    if (priority) {
        updateFields.priority = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();
    }

    const updated = await enquiryRepo.updateStatus(enquiryId, updateFields, userId);
    if (!updated) {
        throw new AppError('Status could not be updated', 400);
    }
    return updated;
};

export const convertEnquiry = async (id, conversionData = {}, userId, token, clinicId = null, role = null) => {
    const existing = await getEnquiryById(id, clinicId, role);

    const effectiveClinicId = clinicId || existing.clinicId;
    let finalPatientId = conversionData.convertedPatientId || existing.convertedPatientId;
    let finalAppointmentId = conversionData.convertedAppointmentId || existing.convertedAppointmentId;

    // Atomically find or create patient profile if not already assigned
    if (!finalPatientId) {
        try {
            const patientServiceUrl = process.env.PATIENT_SERVICE_URL || 'http://127.0.0.1:5002/api/patients';
            const headers = token ? { authorization: `Bearer ${token}` } : {};

            // 1. Check if patient already exists with this phone number
            try {
                const searchRes = await axios.get(`${patientServiceUrl}?search=${encodeURIComponent(existing.phone)}`, { headers, timeout: 4000 });
                const found = searchRes.data?.data?.patients || searchRes.data?.data || [];
                const matchingPatient = Array.isArray(found) ? found.find(p => p.phone === existing.phone) : null;
                if (matchingPatient) {
                    finalPatientId = matchingPatient._id || matchingPatient.id;
                }
            } catch (searchErr) {
                // Non-blocking fallback
            }

            // 2. If no existing patient, create new patient profile
            if (!finalPatientId) {
                const response = await axios.post(patientServiceUrl, {
                    full_name: existing.name,
                    phone: existing.phone,
                    email: existing.email || undefined,
                    address: existing.address || '',
                    gender: existing.gender || 'Male',
                    note: `Converted from lead (${existing.source}): ${existing.interestedService || ''} - ${existing.notes || ''}`,
                    clinicId: effectiveClinicId ? String(effectiveClinicId) : undefined,
                    clinicName: existing.clinicName || ''
                }, { headers, timeout: 5000 });

                if (response.data?.data?._id || response.data?.data?.id) {
                    finalPatientId = response.data.data._id || response.data.data.id;
                }
            }
        } catch (err) {
            console.warn('[enquiry-service] Auto patient creation error:', err.message);
        }
    }

    // Optionally schedule first appointment
    if (conversionData.scheduleAppointment && finalPatientId) {
        try {
            const appointmentServiceUrl = process.env.APPOINTMENT_SERVICE_URL || 'http://127.0.0.1:5004/api/appointments';
            const headers = token ? { authorization: `Bearer ${token}` } : {};

            const apptRes = await axios.post(appointmentServiceUrl, {
                patient: String(finalPatientId),
                doctor: conversionData.doctorId || existing.preferredDoctorId || 'DOC-01',
                date: conversionData.date || existing.preferredDate || new Date().toISOString().split('T')[0],
                start_time: conversionData.start_time || existing.preferredTime || '10:00',
                service: existing.interestedService || 'First Consultation',
                visit_type: 'First Visit',
                reasonForVisit: `First visit converted from lead: ${existing.notes || ''}`,
                clinicId: effectiveClinicId ? String(effectiveClinicId) : undefined,
                clinicName: existing.clinicName || ''
            }, { headers, timeout: 5000 });

            if (apptRes.data?.data?._id || apptRes.data?.data?.id) {
                finalAppointmentId = apptRes.data.data._id || apptRes.data.data.id;
            }
        } catch (apptErr) {
            console.warn('[enquiry-service] Appointment booking failed during lead conversion:', apptErr.message);
        }
    }

    const updatePayload = {
        status: 'CONVERTED',
        convertedPatientId: finalPatientId,
        convertedAppointmentId: finalAppointmentId,
        lastUpdatedBy: userId || 'system'
    };

    return await enquiryRepo.updateById(id, updatePayload);
};

export const deleteEnquiry = async (id, clinicId = null, role = null) => {
    await getEnquiryById(id, clinicId, role);
    return await enquiryRepo.deleteById(id);
};
