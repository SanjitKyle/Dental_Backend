import crypto from 'crypto';
if (!globalThis.crypto) {
    globalThis.crypto = crypto;
}

import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import cors from 'cors';
import connectDB from './config/mongodb.js';
import { setupSwagger } from './config/swagger.js';
import SkinChartRouter from './routes/skinChart.routes.js';
import AppError from './utils/AppError.js';
import globalErrorHandler from './middleware/error.middleware.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 5005;

// Routes - primary route /api/skin-charts, and alias /api/odontograms
app.use('/api/skin-charts', SkinChartRouter);
app.use('/api/odontograms', SkinChartRouter);

// Swagger Documentation
setupSwagger(app);

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', service: 'skin-chart-service' });
});

// 1. Catch 404 for unhandled routes
app.use((req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// 2. Global Error Handling Middleware
app.use(globalErrorHandler);

const server = app.listen(PORT, () => {
    console.log(`SkinChart / Odontogram service is running on port ${PORT}`);
    connectDB();
});

// 3. Graceful shutdown on unhandled rejections
process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! 💥', err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});
