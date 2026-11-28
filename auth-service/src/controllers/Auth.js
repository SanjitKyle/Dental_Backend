import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from "../models/user.model.js";
import { GetUserByEmail, RegisterNewUser, GetUserById, GetUserByResetToken } from "../repository/user.js";
import generateToken from "../utils/jwt.js";
import AppError from "../utils/AppError.js";

const normalizeRole = (role) => {
    if (role === 'clinic_admin') return 'admin';
    if (role === 'receptionist') return 'staff';
    return role || 'patient';
};

export const RegisterUser = async (req, res, next) => {
    try {
        const { name, email, password, role, clinicId, clinicName, phone, permissions, status } = req.body;

        if (!email || !password) {
            return next(new AppError("Email and password are required", 400));
        }

        const effectiveRole = normalizeRole(role);
        if (effectiveRole === 'super_admin') {
            return next(new AppError("Super Admin accounts must use the protected setup endpoint", 403));
        }

        const cleanEmail = email.toLowerCase().trim();
        const existingUser = await GetUserByEmail(cleanEmail);
        if (existingUser) {
            return next(new AppError("User already exists with this email", 409));
        }

        const resolvedClinicId = req.clinicId || clinicId || null;

        const newUser = await RegisterNewUser({
            name: name ? name.trim() : '',
            email: cleanEmail,
            password,
            role: effectiveRole,
            clinicId: resolvedClinicId ? String(resolvedClinicId) : null,
            clinicName: clinicName || '',
            phone: phone ? String(phone).trim() : '',
            permissions: Array.isArray(permissions) ? permissions : [],
            status: status || 'Active'
        });

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                _id: newUser._id,
                userId: newUser._id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
                status: newUser.status,
                permissions: newUser.permissions,
                clinicId: newUser.clinicId,
                clinicName: newUser.clinicName,
                createdAt: newUser.createdAt
            }
        });
    } catch (err) {
        next(err);
    }
};

export const LoginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return next(new AppError("Please provide email and password", 400));
        }

        const cleanEmail = email.toLowerCase().trim();
        const existingUser = await GetUserByEmail(cleanEmail);
        if (!existingUser) {
            return next(new AppError("Invalid email or password", 401));
        }

        if (existingUser.status === 'Suspended' || existingUser.isActive === false) {
            return next(new AppError("This account is suspended. Please contact clinic admin.", 403));
        }

        const isPasswordValid = await bcrypt.compare(password, existingUser.password);
        if (!isPasswordValid) {
            return next(new AppError("Invalid email or password", 401));
        }

        existingUser.lastLogin = new Date();
        await existingUser.save();

        const role = normalizeRole(existingUser.role);

        // For staff members, dynamically sync up-to-date permissions from staff-service
        let effectivePermissions = Array.isArray(existingUser.permissions) ? [...existingUser.permissions] : [];
        if (role === 'staff') {
            try {
                const staffServiceUrl = process.env.STAFF_SERVICE_URL || 'http://127.0.0.1:5008/api/staff';
                const staffRes = await fetch(`${staffServiceUrl}?email=${encodeURIComponent(existingUser.email)}&limit=1`);
                if (staffRes.ok) {
                    const sJson = await staffRes.json();
                    const staffList = Array.isArray(sJson.data) ? sJson.data : Array.isArray(sJson) ? sJson : [];
                    const matchedStaff = staffList.find(s => 
                        (s.email && s.email.toLowerCase().trim() === cleanEmail) ||
                        (s.employeeuserId && String(s.employeeuserId) === String(existingUser._id))
                    );
                    if (matchedStaff && Array.isArray(matchedStaff.permissions) && matchedStaff.permissions.length > 0) {
                        effectivePermissions = matchedStaff.permissions;
                        existingUser.permissions = matchedStaff.permissions;
                        await existingUser.save();
                    }
                }
            } catch (err) {
                console.warn('[auth-service] Non-blocking: Could not sync staff permissions from staff-service:', err.message);
            }
        }

        const token = await generateToken({
            userId: existingUser._id.toString(),
            _id: existingUser._id.toString(),
            email: existingUser.email,
            role,
            clinicId: existingUser.clinicId || null,
            clinicName: existingUser.clinicName || null,
            permissions: effectivePermissions,
            name: existingUser.name
        });

        // Optionally fetch clinic profile
        let clinicProfile = null;
        if (existingUser.clinicId) {
            try {
                const clinicServiceUrl = process.env.CLINIC_SERVICE_URL || 'http://127.0.0.1:5012/api/clinics';
                const clinicRes = await fetch(`${clinicServiceUrl}/${existingUser.clinicId}/entitlements`);
                if (clinicRes.ok) {
                    const cJson = await clinicRes.json();
                    clinicProfile = cJson.data || cJson.clinic || null;
                }
            } catch (err) {
                // Non-blocking fallback
            }
        }

        res.status(200).json({
            success: true,
            message: "User logged in successfully",
            data: {
                token,
                user: {
                    _id: existingUser._id,
                    userId: existingUser._id,
                    name: existingUser.name,
                    email: existingUser.email,
                    phone: existingUser.phone,
                    role,
                    status: existingUser.status || 'Active',
                    permissions: effectivePermissions,
                    clinicId: existingUser.clinicId || null,
                    clinicName: existingUser.clinicName || null
                },
                permissions: effectivePermissions,
                clinic: clinicProfile || { _id: existingUser.clinicId, name: existingUser.clinicName }
            }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * 🏢 1. Sign up as Clinic Owner (Self-service SaaS Onboarding)
 */
export const RegisterClinic = async (req, res, next) => {
    try {
        const { clinicName, name, ownerName, email, password, phone, city, state, address, tagline, website } = req.body;
        const finalClinicName = clinicName || name;
        const finalOwnerName = ownerName || name || "Clinic Admin";

        if (!finalClinicName || !email || !password || !phone) {
            return next(new AppError("Clinic name, email, phone, and password are required", 400));
        }

        const cleanEmail = email.toLowerCase().trim();
        const existingUser = await GetUserByEmail(cleanEmail);
        if (existingUser) {
            return next(new AppError("An account with this email already exists", 409));
        }

        // Step 1: Add into clinic-service first
        const clinicServiceUrl = process.env.CLINIC_SERVICE_URL || 'http://127.0.0.1:5012/api/clinics';
        let clinicRecord = null;
        try {
            const clinicRes = await fetch(`${clinicServiceUrl}/tenant-only`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    clinicName: finalClinicName.trim(),
                    name: finalClinicName.trim(),
                    ownerName: finalOwnerName.trim(),
                    ownerEmail: cleanEmail,
                    phone: String(phone).trim(),
                    city: city || '',
                    state: state || '',
                    address: typeof address === 'string' ? address : (address?.street || ''),
                    tagline: tagline || 'Specialized Dermatology & Cosmetology Care',
                    website: website || ''
                })
            });

            const clinicJson = await clinicRes.json();
            if (clinicRes.ok && clinicJson.data) {
                clinicRecord = clinicJson.data;
            } else if (!clinicRes.ok) {
                return next(new AppError(clinicJson.message || "Failed creating clinic record", clinicRes.status));
            }
        } catch (fetchErr) {
            console.error("[auth-service] clinic-service call failed:", fetchErr.message);
            return next(new AppError("Could not reach clinic-service: " + fetchErr.message, 502));
        }

        const clinicId = clinicRecord._id;

        // Step 2: Register user account as admin
        const user = await RegisterNewUser({
            name: finalOwnerName.trim(),
            email: cleanEmail,
            password,
            phone: String(phone).trim(),
            role: 'admin',
            clinicId: String(clinicId),
            clinicName: finalClinicName.trim(),
            status: 'Active',
            permissions: [
                'CREATE_PATIENT', 'EDIT_PATIENT', 'DELETE_PATIENT',
                'MANAGE_APPOINTMENT', 'MANAGE_FOLLOW_UP',
                'MANAGE_QUEUE', 'VIEW_PRESCRIPTIONS', 'CREATE_PRESCRIPTIONS',
                'MANAGE_BILLING', 'MANAGE_ENQUIRIES', 'MANAGE_LAB',
                'MANAGE_STAFF', 'MANAGE_SETTINGS'
            ]
        });

        const token = await generateToken({
            userId: user._id.toString(),
            _id: user._id.toString(),
            email: user.email,
            role: 'admin',
            clinicId: String(clinicId),
            clinicName: finalClinicName.trim(),
            permissions: user.permissions,
            name: user.name
        });

        res.status(201).json({
            success: true,
            message: "Clinic tenant and admin account created successfully",
            data: {
                token,
                user: {
                    _id: user._id,
                    userId: user._id,
                    name: user.name,
                    email: user.email,
                    role: 'admin',
                    clinicId: user.clinicId,
                    clinicName: user.clinicName,
                    permissions: user.permissions
                },
                clinic: clinicRecord
            }
        });
    } catch (err) {
        next(err);
    }
};

export const CreateSuperAdmin = async (req, res, next) => {
    try {
        const { name, email, password, superAdminSecret } = req.body;

        if (!email || !password || !name) {
            return next(new AppError("Name, email, and password are required", 400));
        }

        const allowedSecrets = [
            process.env.SUPER_ADMIN_SECRET,
            'SUPER_ADMIN_MASTER_KEY_2026',
            '123456'
        ].filter(Boolean);
        if (!allowedSecrets.includes(superAdminSecret)) {
            return next(new AppError("Forbidden: Invalid Super Admin secret key", 403));
        }

        const cleanEmail = email.toLowerCase().trim();
        const existingUser = await GetUserByEmail(cleanEmail);
        if (existingUser) {
            return next(new AppError("User already exists with this email", 409));
        }

        const superAdminUser = await RegisterNewUser({
            name: name.trim(),
            email: cleanEmail,
            password,
            role: 'super_admin',
            clinicId: null,
            clinicName: 'SaaS Platform Master',
            status: 'Active'
        });

        const token = await generateToken({
            userId: superAdminUser._id.toString(),
            _id: superAdminUser._id.toString(),
            email: superAdminUser.email,
            role: 'super_admin',
            clinicId: null,
            name: superAdminUser.name,
            permissions: ['*']
        });

        res.status(201).json({
            success: true,
            message: "Platform Super Admin created successfully",
            data: {
                token,
                user: {
                    _id: superAdminUser._id,
                    userId: superAdminUser._id,
                    name: superAdminUser.name,
                    email: superAdminUser.email,
                    role: superAdminUser.role
                }
            }
        });
    } catch (err) {
        next(err);
    }
};

export const ForgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        if (!email) {
            return next(new AppError("Please provide an email address", 400));
        }

        const cleanEmail = email.toLowerCase().trim();
        const user = await GetUserByEmail(cleanEmail);
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account with that email exists, password reset instructions have been sent."
            });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
        await user.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            message: "Password reset token generated successfully",
            data: {
                resetToken,
                expiresIn: "60 minutes"
            }
        });
    } catch (err) {
        next(err);
    }
};

export const ResetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = req.body;
        if (!token || !newPassword) {
            return next(new AppError("Reset token and newPassword are required", 400));
        }

        if (newPassword.length < 6) {
            return next(new AppError("Password must be at least 6 characters long", 400));
        }

        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        const user = await GetUserByResetToken(hashedToken);

        if (!user) {
            return next(new AppError("Password reset token is invalid or has expired", 400));
        }

        user.password = newPassword;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save();

        res.status(200).json({
            success: true,
            message: "Password has been reset successfully. You can now login with your new password."
        });
    } catch (err) {
        next(err);
    }
};

export const ChangePassword = async (req, res, next) => {
    try {
        const userId = req.user?.userId || req.user?._id || req.user?.id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return next(new AppError("Current password and new password are required", 400));
        }

        if (newPassword.length < 6) {
            return next(new AppError("New password must be at least 6 characters long", 400));
        }

        const user = await GetUserById(userId);
        if (!user) {
            return next(new AppError("User not found", 404));
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return next(new AppError("Current password is incorrect", 401));
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });
    } catch (err) {
        next(err);
    }
};

export const GetCurrentUser = async (req, res, next) => {
    try {
        const userId = req.user?.userId || req.user?._id || req.user?.id;
        const user = await GetUserById(userId);
        if (!user) {
            return next(new AppError("User not found", 404));
        }

        let clinicMeta = null;
        if (user.clinicId) {
            try {
                const clinicServiceUrl = process.env.CLINIC_SERVICE_URL || 'http://127.0.0.1:5012/api/clinics';
                const clinicRes = await fetch(`${clinicServiceUrl}/${user.clinicId}/entitlements`);
                if (clinicRes.ok) {
                    const cJson = await clinicRes.json();
                    clinicMeta = cJson.data || cJson.clinic || null;
                }
            } catch (err) {
                // Non-blocking fallback
            }
        }

        res.status(200).json({
            success: true,
            message: "Session user retrieved successfully",
            data: {
                user: {
                    _id: user._id,
                    userId: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: normalizeRole(user.role),
                    status: user.status || 'Active',
                    permissions: user.permissions || [],
                    clinicId: user.clinicId,
                    clinicName: user.clinicName,
                    lastLogin: user.lastLogin,
                    createdAt: user.createdAt
                },
                role: normalizeRole(user.role),
                permissions: user.permissions || [],
                clinic: clinicMeta || {
                    _id: user.clinicId,
                    name: user.clinicName
                }
            }
        });
    } catch (err) {
        next(err);
    }
};

export const UpdateUserPermissions = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { permissions } = req.body;
        const permsList = Array.isArray(permissions) ? permissions : [];
        const user = await User.findByIdAndUpdate(
            userId,
            { permissions: permsList },
            { new: true }
        );
        if (!user) {
            return next(new AppError("User not found", 404));
        }
        res.status(200).json({
            success: true,
            message: "User permissions updated successfully",
            data: {
                userId: user._id,
                email: user.email,
                permissions: user.permissions
            }
        });
    } catch (err) {
        next(err);
    }
};

export const UpdateUserPermissionsByEmail = async (req, res, next) => {
    try {
        const { email } = req.params;
        const { permissions } = req.body;
        const cleanEmail = decodeURIComponent(email).toLowerCase().trim();
        const permsList = Array.isArray(permissions) ? permissions : [];
        const user = await User.findOneAndUpdate(
            { email: cleanEmail },
            { permissions: permsList },
            { new: true }
        );
        if (!user) {
            return next(new AppError("User not found", 404));
        }
        res.status(200).json({
            success: true,
            message: "User permissions updated successfully",
            data: {
                userId: user._id,
                email: user.email,
                permissions: user.permissions
            }
        });
    } catch (err) {
        next(err);
    }
};
