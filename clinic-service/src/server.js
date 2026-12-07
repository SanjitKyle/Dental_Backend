import crypto from 'crypto';
if (!globalThis.crypto) {
  globalThis.crypto = crypto;
}

import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import connectDB from './config/db.js';
import setupSwagger from './config/swagger.js';
import clinicRoutes from './routes/clinic.routes.js';
import subscriptionRoutes from './routes/subscription.routes.js';
import medicalRepRoutes from './routes/medicalRep.routes.js';
import mrVisitRoutes from './routes/mrVisit.routes.js';
import * as clinicController from './controllers/clinic.controller.js';
import authMiddleware from './middleware/auth.middleware.js';
import AppError from './utils/AppError.js';
import globalErrorHandler from './middleware/error.middleware.js';

const app = express();
const PORT = process.env.PORT || 5012;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Swagger Documentation
setupSwagger(app);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'clinic-service' });
});

// Clinic API Routes
app.use('/api/clinics', clinicRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/medical-reps', medicalRepRoutes);
app.use('/api/mr-visits', mrVisitRoutes);
app.get('/api/dashboard/stats', authMiddleware, clinicController.getDashboardStats);

// 404 Route Catcher
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on clinic-service!`, 404));
});

// Centralized Error Handling Middleware
app.use(globalErrorHandler);

// Start Server
const server = app.listen(PORT, () => {
  console.log(`[clinic-service] Microservice running on port ${PORT}`);
  connectDB();
});

// Process-level safety net
process.on('unhandledRejection', (err) => {
  console.error('[clinic-service] UNHANDLED REJECTION! 💥', err.name, err.message);
  server.close(() => process.exit(1));
});
