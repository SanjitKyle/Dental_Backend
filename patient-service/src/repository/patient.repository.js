import Patient from '../models/patient.js';
import axios from 'axios';

export const createPatient = async (patientData) => {
    const { email, full_name, phone } = patientData;
    const cleanEmail = email && email.trim() ? email.trim().toLowerCase() : `patient_${Date.now()}_${Math.floor(Math.random() * 1000)}@clinic.local`;

    let userId = patientData.userId;
    if (!userId) {
        try {
            const authUrl = process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:5001/api/auth';
            const response = await axios.post(`${authUrl}/register`, {
                name: full_name,
                email: cleanEmail,
                password: 'defaultPassword123',
                role: 'patient',
                clinicId: patientData.clinicId || null,
                clinicName: patientData.clinicName || null,
                phone: phone || ''
            }, { timeout: 5000 });

            if (response.data?.success && response.data?.data) {
                userId = response.data.data?._id || response.data.data?.id;
            }
        } catch (error) {
            console.warn("[patient-service] Warning: Could not register user in auth-service, proceeding with standalone ID:", error.message);
        }
    }

    const finalPatientData = { 
        ...patientData, 
        email: cleanEmail, 
        userId: userId || null,
        clinicId: patientData.clinicId ? String(patientData.clinicId) : null,
        clinicName: patientData.clinicName || null
    };

    let retries = 3;
    while (retries > 0) {
        try {
            const patient = new Patient(finalPatientData);
            return await patient.save();
        } catch (err) {
            if (err.code === 11000 && err.keyPattern?.patientNumber && retries > 1) {
                retries--;
                delete finalPatientData.patientNumber;
                continue;
            }
            throw err;
        }
    }
};

export const getPatientById = async (id, clinicId = null, role = null) => {
    const query = { _id: id };
    if (role !== 'super_admin' && clinicId) {
        query.clinicId = String(clinicId);
    }
    const patient = await Patient.findOne(query);
    return patient;
};

export const updatePatient = async (id, updateData, clinicId = null, role = null) => {
    const query = { _id: id };
    if (role !== 'super_admin' && clinicId) {
        query.clinicId = String(clinicId);
    }
    return await Patient.findOneAndUpdate(
        query,
        { $set: updateData },
        { new: true, runValidators: true }
    );
};

export const getAllPatients = async ({ clinicId, role, limit = 20, skip = 0, search = null, assigned_doctor_id = null }) => {
    let filter = { isDeleted: { $ne: true } };
    if (role !== 'super_admin' || clinicId) {
        if (clinicId) {
            filter.clinicId = String(clinicId);
        } else {
            filter.clinicId = '__unauthorized_no_clinic__';
        }
    }

    if (assigned_doctor_id) {
        filter.assigned_doctor_id = String(assigned_doctor_id);
    }

    if (search) {
        const regex = new RegExp(search.trim(), 'i');
        filter.$or = [
            { full_name: regex },
            { phone: regex },
            { patientNumber: regex }
        ];
    }

    const [patients, total] = await Promise.all([
        Patient.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
        Patient.countDocuments(filter)
    ]);
    return { patients, total };
};

export const deletePatient = async (id, clinicId = null, role = null) => {
    const query = { _id: id };
    if (role !== 'super_admin' && clinicId) {
        query.clinicId = String(clinicId);
    }
    // Soft delete
    return await Patient.findOneAndUpdate(
        query,
        { $set: { isDeleted: true, deletedAt: new Date() } },
        { new: true }
    );
};
