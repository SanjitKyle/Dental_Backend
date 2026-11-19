import jwt from 'jsonwebtoken';

export const Authorization = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: "Please provide a valid bearer token",
                errors: [{ message: "Please provide a valid bearer token" }]
            });
        }

        const token = authHeader.split(' ')[1];
        const secret = process.env.SECRET_KEY || process.env.JWT_SECRET || 'HOSPITAL_MAN';
        const verify = jwt.verify(token, secret);
        if (!verify) {
            return res.status(401).json({
                success: false,
                message: "Please provide a valid token",
                errors: [{ message: "Please provide a valid token" }]
            });
        }

        req.user = {
            ...verify,
            userId: verify.userId || verify._id || verify.id,
            clinicId: verify.clinicId || null,
            role: verify.role === 'clinic_admin' ? 'admin' : verify.role,
            permissions: verify.permissions || []
        };
        req.userId = req.user.userId;
        req.clinicId = req.user.clinicId;
        req.role = req.user.role;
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

export const requireRole = (allowedRoles = []) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access",
                errors: [{ message: "Authentication required" }]
            });
        }
        const userRole = req.user.role === 'clinic_admin' ? 'admin' : req.user.role;
        if (userRole === 'admin' || userRole === 'super_admin' || allowedRoles.includes(userRole)) {
            return next();
        }
        return res.status(403).json({
            success: false,
            message: "Forbidden: You do not have permission to perform this action",
            errors: [{ message: `Role '${userRole}' is not authorized for this resource` }]
        });
    };
};

export const requirePermission = (permission) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access",
                errors: [{ message: "Authentication required" }]
            });
        }
        const userRole = req.user.role === 'clinic_admin' ? 'admin' : req.user.role;
        if (userRole === 'admin' || userRole === 'super_admin') {
            return next();
        }
        if (userRole === 'staff' && Array.isArray(req.user.permissions) && req.user.permissions.includes(permission)) {
            return next();
        }
        return res.status(403).json({
            success: false,
            message: `Forbidden: Missing required permission '${permission}'`,
            errors: [{ message: `User lacks required permission: ${permission}` }]
        });
    };
};
