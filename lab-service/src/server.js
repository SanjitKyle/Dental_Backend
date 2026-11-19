import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import cors from 'cors';
import connectDB from './config/db.js';
import labOrderRoutes from './routes/labOrder.routes.js';
import { globalErrorHandler } from './middleware/error.middleware.js';

const app = express();
const PORT = process.env.PORT || 5013;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', service: 'lab-service' });
});

// Lab Orders Routes
app.use('/api/lab-orders', labOrderRoutes);

// Catch 404
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found on lab-service`,
        errors: [{ message: `Route ${req.originalUrl} not found` }]
    });
});

// Global Error Handler
app.use(globalErrorHandler);

const server = app.listen(PORT, () => {
    console.log(`[lab-service] Microservice running on port ${PORT}`);
    connectDB();
});

process.on('unhandledRejection', (err) => {
    console.error('[lab-service] UNHANDLED REJECTION! 💥', err.name, err.message);
    server.close(() => process.exit(1));
});
