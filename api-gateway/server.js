const express = require('express');
const dotenv = require('dotenv');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const helmet = require('helmet');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');

dotenv.config();
const app = express();

// 1. Security Headers
app.use(helmet());

// 2. Prevent HTTP Parameter Pollution
app.use(hpp());

// 3. CORS Configuration
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://dentalbackend.kyleinfotech.co.in'
];
if (process.env.FRONTEND_URL) {
    allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.kyleinfotech.co.in')) {
            callback(null, true);
        } else {
            callback(null, true); // Permissive for development & staging
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// 4. Rate Limiting (500 requests per 15 minutes per IP)
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again after 15 minutes',
        errors: [{ message: 'Rate limit exceeded' }]
    }
});
app.use('/api', generalLimiter);

// 5. Centralized Swagger Portal for Microservices
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = {
    openapi: '3.0.0',
    info: {
        title: 'Clinic & Dermatology Hospital Microservices API Gateway',
        version: '2.0.0',
        description: 'Multi-tenant, strict clinic scoped backend architecture with RBAC and uniform API formatting.'
    },
    servers: [
        { url: 'https://dentalbackend.kyleinfotech.co.in', description: 'Production API Gateway' },
        { url: 'http://localhost:5000', description: 'Local API Gateway' }
    ],
    tags: [
        { name: 'Auth', description: 'Authentication & RBAC credentials (/api/auth)' },
        { name: 'Clinics', description: 'Clinic profile & multi-tenant settings (/api/clinics)' },
        { name: 'Dashboard', description: 'Real-time KPIs & clinical analytics (/api/dashboard)' },
        { name: 'Doctors', description: 'Doctor schedules & dermatologist profiles (/api/doctors)' },
        { name: 'Patients', description: 'Patient records & Fitzpatrick skin typing (/api/patients)' },
        { name: 'Appointments', description: 'Clinical booking & slot management (/api/appointments)' },
        { name: 'Queue', description: 'Live OPD queue & sequential token dispatch (/api/queue)' },
        { name: 'Prescriptions', description: 'Dermatology prescriptions & medications (/api/prescriptions)' },
        { name: 'Invoices', description: 'GST Tax invoices & billing (/api/invoices)' },
        { name: 'Enquiries', description: 'CRM lead pipeline & conversions (/api/enquiries)' },
        { name: 'SkinCharts', description: 'Facial & body skin treatment mapping (/api/skin-charts, /api/odontograms)' },
        { name: 'LabOrders', description: 'Clinical supply & skincare formulation tracker (/api/lab-orders)' },
        { name: 'Staff', description: 'Clinic assistants & staff permissions (/api/staff)' }
    ],
    paths: {
        '/health': {
            get: {
                summary: 'API Gateway Health Check',
                responses: { 200: { description: 'Gateway healthy' } }
            }
        }
    }
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Route to Auth Service (Port 5001)
app.use(createProxyMiddleware({
    pathFilter: '/api/auth',
    target: process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:5001',
    changeOrigin: true
}));

// Route to Patient Service (Port 5002)
app.use(createProxyMiddleware({
    pathFilter: '/api/patients',
    target: process.env.PATIENT_SERVICE_URL || 'http://127.0.0.1:5002',
    changeOrigin: true
}));

// Route to Doctor Service (Port 5003)
app.use(createProxyMiddleware({
    pathFilter: '/api/doctors',
    target: process.env.DOCTOR_SERVICE_URL || 'http://127.0.0.1:5003',
    changeOrigin: true
}));

// Route to Appointment Service (Port 5004)
app.use(createProxyMiddleware({
    pathFilter: '/api/appointments',
    target: process.env.APPOINTMENT_SERVICE_URL || 'http://127.0.0.1:5004',
    changeOrigin: true
}));

// Route to Skin Treatment Charts & Odontogram Service (Port 5005)
app.use(createProxyMiddleware({
    pathFilter: ['/api/skin-charts', '/api/odontograms'],
    target: process.env.ODONTOGRAM_SERVICE_URL || 'http://127.0.0.1:5005',
    changeOrigin: true
}));

// Route to Prescription Service (Port 5006)
app.use(createProxyMiddleware({
    pathFilter: '/api/prescriptions',
    target: process.env.PRESCRIPTION_SERVICE_URL || 'http://127.0.0.1:5006',
    changeOrigin: true
}));

// Route to Enquiry Service (Port 5007)
app.use(createProxyMiddleware({
    pathFilter: '/api/enquiries',
    target: process.env.ENQUIRY_SERVICE_URL || 'http://127.0.0.1:5007',
    changeOrigin: true
}));

// Route to Staff Service (Port 5008)
app.use(createProxyMiddleware({
    pathFilter: '/api/staff',
    target: process.env.STAFF_SERVICE_URL || 'http://127.0.0.1:5008',
    changeOrigin: true
}));

// Route to Invoice Service (Port 5010)
app.use(createProxyMiddleware({
    pathFilter: '/api/invoices',
    target: process.env.INVOICE_SERVICE_URL || 'http://127.0.0.1:5010',
    changeOrigin: true
}));

// Route to Token Queue Service (Port 5011)
app.use(createProxyMiddleware({
    pathFilter: '/api/queue',
    target: process.env.QUEUE_SERVICE_URL || 'http://127.0.0.1:5011',
    changeOrigin: true
}));

// Route to Clinic Service, SaaS Subscription & Medical Representatives (Port 5012)
app.use(createProxyMiddleware({
    pathFilter: ['/api/clinics', '/api/subscription', '/api/medical-reps', '/api/mr-visits'],
    target: process.env.CLINIC_SERVICE_URL || 'http://127.0.0.1:5012',
    changeOrigin: true
}));

// Route to Dashboard KPIs (Proxies to Clinic Service Port 5012)
app.use(createProxyMiddleware({
    pathFilter: '/api/dashboard',
    target: process.env.CLINIC_SERVICE_URL || 'http://127.0.0.1:5012',
    changeOrigin: true
}));

// Route to Clinical Supply & Lab Products Tracker (Port 5013)
app.use(createProxyMiddleware({
    pathFilter: '/api/lab-orders',
    target: process.env.LAB_SERVICE_URL || 'http://127.0.0.1:5013',
    changeOrigin: true
}));

// Route to AI Assistant Service (Port 5009)
app.use(createProxyMiddleware({
    pathFilter: '/api/ai',
    target: process.env.AI_SERVICE_URL || 'http://127.0.0.1:5009',
    changeOrigin: true
}));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log('API Gateway is running on port ' + PORT);
});
