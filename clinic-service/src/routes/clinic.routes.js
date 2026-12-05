import express from 'express';
import * as clinicController from '../controllers/clinic.controller.js';
import authMiddleware, { requireAdmin, requireSuperAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Clinics
 *   description: Multi-Tenant Dental Clinic Management & SaaS Subscriptions
 */

/**
 * @swagger
 * /api/clinics/register:
 *   post:
 *     summary: Register a new Dental Clinic (Public SaaS Onboarding)
 *     tags: [Clinics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clinicName, ownerName, ownerEmail, password, phone]
 *             properties:
 *               clinicName: { type: string, example: "Apex Dental Care" }
 *               ownerName: { type: string, example: "Dr. Rajesh Gupta" }
 *               ownerEmail: { type: string, example: "dr.rajesh@apexdental.com" }
 *               password: { type: string, example: "Secret123" }
 *               phone: { type: string, example: "+91 98765 43210" }
 *               city: { type: string, example: "Mumbai" }
 *               state: { type: string, example: "Maharashtra" }
 *               address: { type: string, example: "Shop 4, Sunrise Plaza" }
 *     responses:
 *       201:
 *         description: Clinic successfully created with 14-day trial
 */
router.post('/register', clinicController.registerClinic);
router.post('/tenant-only', clinicController.createTenantOnly);

/**
 * @swagger
 * /api/clinics/me:
 *   get:
 *     summary: Get profile of logged-in user's clinic (White-label details)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Clinic profile data
 */
router.get('/me', authMiddleware, clinicController.getMyClinic);
router.patch('/me', authMiddleware, requireAdmin, clinicController.updateMyClinic);
router.put('/me', authMiddleware, requireAdmin, clinicController.updateMyClinic);
router.get('/dashboard/stats', authMiddleware, clinicController.getDashboardStats);


/**
 * @swagger
 * /api/clinics/me/upgrade-plan:
 *   post:
 *     summary: Self-serve upgrade clinic subscription plan (STARTER, PRO, ENTERPRISE)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [plan]
 *             properties:
 *               plan: { type: string, enum: [STARTER, PRO, ENTERPRISE] }
 *     responses:
 *       200:
 *         description: Clinic plan upgraded successfully
 */
router.post('/me/upgrade-plan', authMiddleware, clinicController.upgradeMyPlan);

/**
 * @swagger
 * /api/clinics/{id}/entitlements:
 *   get:
 *     summary: Check subscription status, validity, and plan limits
 *     tags: [Clinics]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Clinic entitlements and status
 *       403:
 *         description: Subscription expired or clinic suspended
 */
router.get('/:id/entitlements', clinicController.getEntitlements);

/**
 * @swagger
 * /api/clinics/subscription/webhook:
 *   post:
 *     summary: Stripe / Razorpay billing webhook receiver
 *     tags: [Clinics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clinicId, event]
 *             properties:
 *               clinicId: { type: string }
 *               event: { type: string }
 *               plan: { type: string }
 *               status: { type: string }
 *     responses:
 *       200:
 *         description: Webhook processed
 */
router.post('/subscription/webhook', clinicController.handleBillingWebhook);


/**
 * @swagger
 * /api/clinics/me:
 *   patch:
 *     summary: Update clinic settings, logo, GSTIN, and letterhead
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Clinic profile updated
 */
router.patch('/me', authMiddleware, clinicController.updateMyClinic);

/**
 * Super Admin Routes
 *
 * All routes below require a JWT with role `super_admin`.
 */
/**
 * @swagger
 * /api/clinics:
 *   get:
 *     summary: List clinics (Super Admin)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *       - in: query
 *         name: plan
 *         schema: { type: string, enum: [ALL, TRIAL, STARTER, GROWTH, PRO, ENTERPRISE] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [ALL, ACTIVE, PAST_DUE, CANCELLED, EXPIRED] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated clinics
 *       403:
 *         description: Super Admin role required
 */
router.get('/', authMiddleware, requireSuperAdmin, clinicController.listClinics);
/**
 * @swagger
 * /api/clinics/stats/metrics:
 *   get:
 *     summary: Get platform clinic and subscription metrics (Super Admin)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Clinic totals and subscription statuses
 */
router.get('/stats/metrics', authMiddleware, requireSuperAdmin, clinicController.getMetrics);
/**
 * @swagger
 * /api/clinics/{id}/status:
 *   patch:
 *     summary: Activate or suspend a clinic (Super Admin)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [isActive]
 *             properties:
 *               isActive: { type: boolean }
 *     responses:
 *       200:
 *         description: Clinic status updated
 */
router.patch('/:id/status', authMiddleware, requireSuperAdmin, clinicController.setClinicActiveStatus);
router.post('/:id/update-status', authMiddleware, requireSuperAdmin, clinicController.setClinicActiveStatus);
/**
 * @swagger
 * /api/clinics/{id}/subscription:
 *   patch:
 *     summary: Update clinic plan and subscription dates/status (Super Admin)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               plan: { type: string, enum: [TRIAL, STARTER, GROWTH, PRO, ENTERPRISE] }
 *               status: { type: string, enum: [ACTIVE, PAST_DUE, CANCELLED, EXPIRED] }
 *               trialEndsAt: { type: string, format: date-time, nullable: true }
 *               currentPeriodEnd: { type: string, format: date-time, nullable: true }
 *     responses:
 *       200:
 *         description: Subscription updated
 */
router.patch('/:id/subscription', authMiddleware, requireSuperAdmin, clinicController.updateClinicSubscription);
router.post('/:id/update-subscription', authMiddleware, requireSuperAdmin, clinicController.updateClinicSubscription);
router.get('/:id', authMiddleware, requireSuperAdmin, clinicController.getClinicById);

export default router;
