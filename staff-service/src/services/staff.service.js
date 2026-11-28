import axios from 'axios';
import * as staffRepository from '../repository/staff.repository.js';
import AppError from '../utils/AppError.js';

export const createStaff = async (data, token) => {
    // SaaS Subscription & Plan Entitlement Verification
    if (data.clinicId) {
        try {
            const clinicUrl = process.env.CLINIC_SERVICE_URL || 'http://127.0.0.1:5012/api/clinics';
            const entitlementRes = await axios.get(`${clinicUrl}/${data.clinicId}/entitlements`);
            const entitlement = entitlementRes.data?.data || entitlementRes.data;

            if (entitlement && !entitlement.allowed) {
                throw new AppError(entitlement.reason || "Clinic subscription is inactive", 403);
            }

            if (entitlement?.maxStaff) {
                const { total: currentCount } = await staffRepository.findAll({
                    clinicId: String(data.clinicId),
                    limit: 1,
                    skip: 0
                });

                if (currentCount >= entitlement.maxStaff) {
                    throw new AppError(
                        `Staff limit (${entitlement.maxStaff}) reached for your ${entitlement.plan} plan. Please upgrade your subscription to add more staff.`,
                        403
                    );
                }
            }
        } catch (entitlementErr) {
            if (entitlementErr instanceof AppError) throw entitlementErr;
            if (entitlementErr.response?.data?.message) {
                throw new AppError(entitlementErr.response.data.message, entitlementErr.response.status || 403);
            }
            console.warn("[staff-service] Could not contact clinic-service for entitlement check:", entitlementErr.message);
        }
    }

    return await staffRepository.create(data, token);
};

export const getAllStaff = async ({ clinicId, userId, role, limit, skip }) => {
    return await staffRepository.findAll({ clinicId, userId, role, limit, skip });
};

export const getStaffById = async (id, clinicId = null, role = null) => {
    const staff = await staffRepository.findById(id);
    if (!staff) {
        throw new AppError('Staff member not found', 404);
    }
    if (role !== 'super_admin' && clinicId && staff.clinicId && String(staff.clinicId) !== String(clinicId)) {
        throw new AppError('Forbidden: Cannot access staff from another clinic', 403);
    }
    return staff;
};

export const updateStaff = async (id, data, clinicId = null, role = null) => {
    const existing = await staffRepository.findById(id);
    if (!existing) {
        throw new AppError('Staff member not found', 404);
    }
    if (role !== 'super_admin' && clinicId && existing.clinicId && String(existing.clinicId) !== String(clinicId)) {
        throw new AppError('Forbidden: Cannot update staff from another clinic', 403);
    }
    const staff = await staffRepository.update(id, data);

    // Automatically sync updated permissions to auth-service User model
    if (Array.isArray(data.permissions)) {
        try {
            const authUrl = process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:5001/api/auth';
            if (existing.employeeuserId) {
                await axios.put(`${authUrl}/users/${existing.employeeuserId}/permissions`, {
                    permissions: data.permissions
                });
            } else if (existing.email) {
                await axios.put(`${authUrl}/users/by-email/${encodeURIComponent(existing.email)}/permissions`, {
                    permissions: data.permissions
                });
            }
        } catch (authSyncErr) {
            console.warn('[staff-service] Non-blocking: Could not sync updated permissions to auth-service:', authSyncErr.message);
        }
    }

    return staff;
};

export const deleteStaff = async (id, clinicId = null, role = null) => {
    const existing = await staffRepository.findById(id);
    if (!existing) {
        throw new AppError('Staff member not found', 404);
    }
    if (role !== 'super_admin' && clinicId && existing.clinicId && String(existing.clinicId) !== String(clinicId)) {
        throw new AppError('Forbidden: Cannot delete staff from another clinic', 403);
    }
    const staff = await staffRepository.remove(id);
    return staff;
};

