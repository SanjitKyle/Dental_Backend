import jwt from "jsonwebtoken";
import dotenv from 'dotenv';
dotenv.config();

export const AuthMiddleWare = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: Bearer token is missing",
                errors: [{ message: "Bearer token is missing" }]
            });
        }

        const token = authHeader.split(' ')[1];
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

export const requireBillingPermission = (req, res, next) => {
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
    if (req.role === 'staff' && (req.permissions?.includes('MANAGE_BILLING') || req.permissions?.includes('PROCESS_BILLING'))) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: "Forbidden: MANAGE_BILLING permission required",
        errors: [{ message: "Insufficient permissions for billing operations" }]
    });
};

export const requireAdmin = (req, res, next) => {
    if (req.role === 'admin' || req.role === 'super_admin') {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: "Forbidden: Admin access required",
        errors: [{ message: "Only clinic admins can void invoices" }]
    });
};

export const MiddleWear = AuthMiddleWare;
export default AuthMiddleWare;
