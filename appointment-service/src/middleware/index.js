import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

export const Auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please provide a valid bearer token",
                errors: [{ message: "Bearer token missing" }]
            });
        }
        const token = authHeader.split(" ")[1];
        const secret = process.env.SECRET_KEY || process.env.JWT_SECRET || 'HOSPITAL_MAN';
        const decode = jwt.verify(token, secret);
        
        const role = decode?.role === 'clinic_admin' ? 'admin' : (decode?.role || 'patient');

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

export const requireAppointmentPermission = (req, res, next) => {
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
    if (req.role === 'staff' && req.permissions?.includes('MANAGE_APPOINTMENT')) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: "Forbidden: MANAGE_APPOINTMENT permission required",
        errors: [{ message: "Insufficient permissions to manage appointment" }]
    });
};
