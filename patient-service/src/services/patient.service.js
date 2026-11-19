import * as patientRepository from '../repository/patient.repository.js';
import AppError from '../utils/AppError.js';

export const createProfile = async (data) => {
    return await patientRepository.createPatient(data);
};

export const getProfile = async (id, clinicId = null, role = null) => {
    const patient = await patientRepository.getPatientById(id, clinicId, role);
    if (!patient || patient.isDeleted) {
        throw new AppError('Patient profile not found.', 404);
    }
    return patient;
};

export const updateProfile = async (id, data, clinicId = null, role = null) => {
    const patient = await patientRepository.updatePatient(id, data, clinicId, role);
    if (!patient || patient.isDeleted) {
        throw new AppError('Patient profile not found.', 404);
    }
    return patient;
};

export const getAllProfiles = async ({ clinicId, role, limit = 20, skip = 0, search = null, assigned_doctor_id = null }) => {
    return await patientRepository.getAllPatients({ clinicId, role, limit, skip, search, assigned_doctor_id });
};

export const deletePatientById = async (id, clinicId = null, role = null) => {
    const response = await patientRepository.deletePatient(id, clinicId, role);
    if (!response) {
        throw new AppError('Patient profile not found.', 404);
    }
    return response;
};

export const getAlerts = async (id, clinicId = null, role = null) => {
    const patient = await getProfile(id, clinicId, role);
    return patient.medicalAlerts || patient.allergies || [];
};

export const updateAlerts = async (id, alerts = [], clinicId = null, role = null) => {
    const updateData = {
        medicalAlerts: Array.isArray(alerts) ? alerts : [alerts],
        allergies: Array.isArray(alerts) ? alerts : [alerts]
    };
    return await updateProfile(id, updateData, clinicId, role);
};
