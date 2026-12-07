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
    req.clinicName = decoded?.clinicName || '';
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

export const requireMRPermission = (requiredPermission) => (req, res, next) => {
  const role = req.userRole || req.role;

  if (role === 'patient') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Patients cannot access Medical Representatives module',
      errors: [{ message: 'Access denied for patient role' }]
    });
  }

  if (role === 'admin' || role === 'super_admin') {
    return next();
  }

  if (role === 'doctor') {
    if (requiredPermission === 'DELETE_MR') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Doctors do not have DELETE_MR permission',
        errors: [{ message: 'DELETE_MR is restricted for doctor role' }]
      });
    }
    return next();
  }

  if (role === 'staff') {
    const perms = Array.isArray(req.permissions) ? req.permissions : [];
    const hasViewAccess =
      requiredPermission === 'VIEW_MR' &&
      ['VIEW_MR', 'MANAGE_MR', 'EDIT_MR', 'DELETE_MR'].some((p) => perms.includes(p));

    if (!requiredPermission || hasViewAccess || perms.includes(requiredPermission) || perms.includes('*')) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: `Forbidden: ${requiredPermission} permission required`,
      errors: [{ message: `Insufficient staff permissions (${requiredPermission} required)` }]
    });
  }

  return res.status(403).json({
    success: false,
    message: 'Forbidden: Insufficient role permissions',
    errors: [{ message: 'Allowed roles: admin, doctor, staff' }]
  });
};

export default authMiddleware;
