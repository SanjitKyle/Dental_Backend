import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const AuthMiddleWare = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Bearer token is missing",
                errors: [{ message: "Bearer token is missing" }]
            });
        }
        const token = authHeader.split(" ")[1];
        const secret = process.env.SECRET_KEY || process.env.JWT_SECRET || 'HOSPITAL_MAN';
        const decode = jwt.verify(token, secret);

        const role = decode?.role === 'clinic_admin' ? 'admin' : (decode?.role || 'staff');

        req.user = {
            ...decode,
            userId: decode?._id || decode?.id || decode?.userId,
            clinicId: decode?.clinicId || null,
            role,
            permissions: decode?.permissions || []
        };

        req.userId = req.user.userId;
        req.role = req.user.role;
        req.clinicId = req.user.clinicId;
        req.clinicName = decode?.clinicName || null;
        req.permissions = req.user.permissions;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
            errors: [{ message: error.message || "Invalid or expired token" }]
        });
    }
};

export const requirePermission = (permission) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
                errors: [{ message: "Authentication required" }]
            });
        }
        if (req.role === 'admin' || req.role === 'super_admin') {
            return next();
        }
        if (req.role === 'doctor') {
            // Doctors can view and update patients
            if (['VIEW_PATIENT', 'EDIT_PATIENT', 'CREATE_PATIENT'].includes(permission)) {
                return next();
            }
        }
        if (req.role === 'staff' && Array.isArray(req.permissions) && req.permissions.includes(permission)) {
            return next();
        }
        return res.status(403).json({
            success: false,
            message: `Forbidden: Missing required permission '${permission}'`,
            errors: [{ message: `User lacks required permission: ${permission}` }]
        });
    };
};

export const requireAdmin = (req, res, next) => {
    if (req.role === 'admin' || req.role === 'super_admin' || (req.role === 'staff' && req.permissions?.includes('DELETE_PATIENT'))) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: "Forbidden: Admin or DELETE_PATIENT permission required",
        errors: [{ message: "Insufficient permissions to delete patient" }]
    });
};

export default AuthMiddleWare;
