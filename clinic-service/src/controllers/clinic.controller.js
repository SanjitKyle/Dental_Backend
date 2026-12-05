import * as clinicService from '../services/clinic.service.js';

export const createTenantOnly = async (req, res, next) => {
  try {
    const clinic = await clinicService.createClinicTenantOnly(req.body);
    res.status(201).json({
      success: true,
      message: 'Clinic tenant record created successfully',
      data: clinic
    });
  } catch (err) {
    next(err);
  }
};

export const registerClinic = async (req, res, next) => {
  try {
    const clinic = await clinicService.registerNewClinic(req.body);
    res.status(201).json({
      success: true,
      message: 'Clinic registered successfully with 2-month Free Trial on Growth Package',
      data: clinic,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyClinic = async (req, res, next) => {
  try {
    const clinicId = req.clinicId || req.params.id;
    if (!clinicId) {
      return res.status(400).json({
        success: false,
        message: 'Clinic ID not found in token',
        errors: [{ message: 'No clinic association found in token' }]
      });
    }

    const clinic = await clinicService.getClinicProfile(clinicId);
    res.status(200).json({
      success: true,
      message: 'Clinic profile retrieved successfully',
      data: clinic,
    });
  } catch (err) {
    next(err);
  }
};

export const updateMyClinic = async (req, res, next) => {
  try {
    const clinicId = req.clinicId || req.params.id;
    if (!clinicId) {
      return res.status(400).json({
        success: false,
        message: 'Clinic ID not found in token',
        errors: [{ message: 'No clinic association found in token' }]
      });
    }
    const updated = await clinicService.updateClinicProfile(clinicId, req.body);
    res.status(200).json({
      success: true,
      message: 'Clinic profile & settings updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const clinicId = req.clinicId || req.params.id;
    if (!clinicId) {
      return res.status(400).json({
        success: false,
        message: 'Clinic ID not found in token',
        errors: [{ message: 'No clinic association found in token' }]
      });
    }

    const authToken = req.headers.authorization;
    const stats = await clinicService.getDashboardStats(clinicId, authToken);
    res.status(200).json({
      success: true,
      message: 'Dashboard stats retrieved successfully',
      data: stats
    });
  } catch (err) {
    next(err);
  }
};

// Super-Admin controllers
export const listClinics = async (req, res, next) => {
  try {
    const { page, limit, plan, status, search } = req.query;
    const authToken = req.headers.authorization || null;
    const result = await clinicService.listAllClinics({ page, limit, plan, status, search, authToken });
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const getClinicById = async (req, res, next) => {
  try {
    const authToken = req.headers.authorization || null;
    const clinic = await clinicService.getClinicDetailsForAdmin(req.params.id, authToken);
    res.status(200).json({
      success: true,
      data: clinic,
    });
  } catch (err) {
    next(err);
  }
};

export const setClinicActiveStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive must be a boolean',
      });
    }
    const updated = await clinicService.toggleClinicStatus(id, isActive);
    res.status(200).json({
      success: true,
      message: `Clinic status set to ${isActive ? 'ACTIVE' : 'SUSPENDED'}`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const updateClinicSubscription = async (req, res, next) => {
  try {
    const updated = await clinicService.updateClinicSubscription(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Clinic subscription updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const getMetrics = async (req, res, next) => {
  try {
    const metrics = await clinicService.getPlatformMetrics();
    res.status(200).json({
      success: true,
      data: metrics,
    });
  } catch (err) {
    next(err);
  }
};

export const getEntitlements = async (req, res, next) => {
  try {
    const clinicId = req.params.id || req.clinicId;
    if (!clinicId) {
      return res.status(400).json({ success: false, message: 'clinicId is required' });
    }

    const entitlement = await clinicService.checkClinicEntitlement(clinicId);
    if (!entitlement.allowed) {
      return res.status(entitlement.statusCode || 403).json({
        success: false,
        message: entitlement.reason,
        data: entitlement,
      });
    }

    res.status(200).json({
      success: true,
      data: entitlement,
    });
  } catch (err) {
    next(err);
  }
};

export const upgradeMyPlan = async (req, res, next) => {
  try {
    const clinicId = req.clinicId || req.params.id;
    if (!clinicId) {
      return res.status(400).json({ success: false, message: 'Clinic ID not found in token' });
    }

    const { plan } = req.body;
    if (!plan) {
      return res.status(400).json({ success: false, message: 'plan is required (STARTER, GROWTH, PRO, ENTERPRISE)' });
    }

    const updated = await clinicService.upgradeClinicPlan(clinicId, plan);
    res.status(200).json({
      success: true,
      message: `Clinic plan upgraded to ${plan} successfully`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const handleBillingWebhook = async (req, res, next) => {
  try {
    const result = await clinicService.processBillingWebhook(req.body);
    res.status(200).json({
      success: true,
      message: 'Subscription webhook processed successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

