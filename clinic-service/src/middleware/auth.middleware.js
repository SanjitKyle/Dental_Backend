import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Bearer token is missing',
        errors: [{ message: 'Bearer token is missing' }]
      });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Bearer token is missing',
        errors: [{ message: 'Bearer token is missing' }]
      });
    }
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
    req.userRole = req.user.role;
    req.role = req.user.role;
    req.clinicId = req.user.clinicId;
    req.permissions = req.user.permissions;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      errors: [{ message: error.message || 'Invalid or expired token' }]
    });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.userRole === 'admin' || req.userRole === 'super_admin' || (req.permissions && req.permissions.includes('MANAGE_SETTINGS'))) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Forbidden: Admin access required',
    errors: [{ message: 'Action requires admin role or MANAGE_SETTINGS permission' }]
  });
};

export const requireSuperAdmin = (req, res, next) => {
  if (req.userRole !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Super Admin access required',
      errors: [{ message: 'Super admin role required' }]
    });
  }
  next();
};

export default authMiddleware;
