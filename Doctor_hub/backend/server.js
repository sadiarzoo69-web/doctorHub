const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const { testConnection } = require('./config/db');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const historyRoutes = require('./routes/historyRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Security & Logging Middleware
app.use(helmet());
app.use(morgan('combined'));

// CORS Configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));

// Body Parser Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Test Database Connection
testConnection();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/prescriptions', prescriptionRoutes);

// Health check endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Doctor Hub API is running!',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

// API Documentation endpoint
app.get('/api/docs', (req, res) => {
    res.json({
        success: true,
        message: 'Doctor Hub API Documentation',
        endpoints: {
            auth: [
                'POST /api/auth/register',
                'POST /api/auth/login',
                'GET /api/auth/me',
                'PUT /api/auth/profile',
                'POST /api/auth/change-password',
                'POST /api/auth/logout'
            ],
            doctors: [
                'GET /api/doctors',
                'GET /api/doctors/:id',
                'GET /api/doctors/search?q=query',
                'GET /api/doctors/disease/:disease',
                'GET /api/doctors/treatment/:type'
            ],
            appointments: [
                'POST /api/appointments',
                'GET /api/appointments/my-appointments',
                'GET /api/appointments/:id',
                'PUT /api/appointments/:id'
            ],
            payments: [
                'POST /api/payments/upload/:appointment_id',
                'PUT /api/payments/verify/:payment_id',
                'GET /api/payments/status/:appointment_id'
            ],
            medical_history: [
                'POST /api/history',
                'GET /api/history/my-history',
                'GET /api/history/:history_id',
                'GET /api/history/patient/:patient_id'
            ],
            prescriptions: [
                'POST /api/prescriptions',
                'GET /api/prescriptions/my-prescriptions',
                'GET /api/prescriptions/:prescription_id'
            ]
        }
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('❌ Error:', err);
    
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err);
    process.exit(1);
});