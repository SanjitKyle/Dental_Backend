import { Router } from "express";
import { 
    RegisterUser, 
    LoginUser, 
    RegisterClinic, 
    CreateSuperAdmin,
    ForgotPassword,
    ResetPassword,
    ChangePassword,
    GetCurrentUser,
    UpdateUserPermissions,
    UpdateUserPermissionsByEmail
} from "../controllers/Auth.js";
import { Authorization } from "../middleware/Authorization.js";
const AuthRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User registration, Clinic SaaS onboarding, and login APIs
 */

/**
 * @swagger
 * /api/auth/register-clinic:
 *   post:
 *     summary: Sign up as a new Clinic (Self-service SaaS Onboarding)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clinicName, ownerName, email, password, phone]
 *             properties:
 *               clinicName: { type: string, example: "Smile Dental Hospital" }
 *               ownerName: { type: string, example: "Dr. Ananya Sharma" }
 *               email: { type: string, format: email, example: "dr.ananya@smiledental.com" }
 *               password: { type: string, example: "Secret123" }
 *               phone: { type: string, example: "+91 99887 66554" }
 *               city: { type: string, example: "Pune" }
 *               state: { type: string, example: "Maharashtra" }
 *     responses:
 *       201:
 *         description: Clinic created with 2-month Free Trial on Growth Package and JWT token
 */
AuthRouter.post('/register-clinic', RegisterClinic);

/**
 * @swagger
 * /api/auth/create-super-admin:
 *   post:
 *     summary: Create Platform Super Admin (Master SaaS Owner)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, superAdminSecret]
 *             properties:
 *               name: { type: string, example: "Sanjit (Platform Admin)" }
 *               email: { type: string, format: email, example: "admin@kyleinfotech.co.in" }
 *               password: { type: string, example: "AdminMaster2026!" }
 *               superAdminSecret: { type: string, description: "Must match the configured SUPER_ADMIN_SECRET" }
 *     responses:
 *       201:
 *         description: Super Admin account initialized
 *       403:
 *         description: Invalid master secret key
 *       503:
 *         description: Super Admin setup secret is not configured
 */
AuthRouter.post('/create-super-admin', CreateSuperAdmin);

AuthRouter.post('/register', RegisterUser);
AuthRouter.post('/login', LoginUser);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Request password reset link / token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, example: "doctor@clinic.com" }
 *     responses:
 *       200:
 *         description: Reset instructions sent
 */
AuthRouter.post('/forgot-password', ForgotPassword);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset password using token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token: { type: string }
 *               newPassword: { type: string, example: "NewPassword123" }
 *     responses:
 *       200:
 *         description: Password reset successfully
 */
AuthRouter.post('/reset-password', ResetPassword);

/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     summary: Change current password (Authenticated)
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword: { type: string }
 *     responses:
 *       200:
 *         description: Password updated successfully
 */
AuthRouter.post('/change-password', Authorization, ChangePassword);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get profile of authenticated user
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile data
 */
AuthRouter.get('/me', Authorization, GetCurrentUser);

// Internal & Admin sync endpoints for User permissions
AuthRouter.put('/users/:userId/permissions', UpdateUserPermissions);
AuthRouter.put('/users/by-email/:email/permissions', UpdateUserPermissionsByEmail);

export default AuthRouter;
