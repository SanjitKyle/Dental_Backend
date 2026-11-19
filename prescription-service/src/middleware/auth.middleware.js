import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: No token provided",
                errors: [{ message: "Bearer token missing" }]
            });
        }

        const token = authHeader.split(' ')[1];
        const secret = process.env.SECRET_KEY || process.env.JWT_SECRET || 'HOSPITAL_MAN';
        const decoded = jwt.verify(token, secret);

        const role = decoded?.role === 'clinic_admin' ? 'admin' : (decoded?.role || 'staff');

        req.user = {
            ...decoded,
            userId: decoded?._id || decoded?.id || decoded?.userId,
            clinicId: decoded?.clinicId || null,
            role,
            permissions: decoded?.permissions || []
        };

        req.userId = req.user.userId;
        req.role = req.user.role;
        req.clinicId = req.user.clinicId;
        req.clinicName = decoded?.clinicName || null;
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

export const requireDoctorOrAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
            errors: [{ message: "Authentication required" }]
        });
    }
    if (req.role === 'admin' || req.role === 'super_admin' || req.role === 'doctor') {
        return next();
    }
    if (req.role === 'staff' && req.permissions?.includes('CREATE_PRESCRIPTIONS')) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: "Forbidden: Doctor or Admin role required",
        errors: [{ message: "Only doctors and clinic admins can create or edit prescriptions" }]
    });
};

export const requireStatusPermission = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
            errors: [{ message: "Authentication required" }]
        });
    }
    if (req.role === 'admin' || req.role === 'super_admin' || req.role === 'doctor') {
        return next();
    }
    if (req.role === 'staff' && (req.permissions?.includes('VIEW_PRESCRIPTIONS') || req.permissions?.includes('CREATE_PRESCRIPTIONS'))) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: "Forbidden: Insufficient permissions to update prescription status",
        errors: [{ message: "Requires VIEW_PRESCRIPTIONS or CREATE_PRESCRIPTIONS permission" }]
    });
};

export default authMiddleware;
