// Utility functions for Doctor Hub

// Generate unique appointment ID
const generateAppointmentId = () => {
    return `APT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
};

// Generate unique transaction ID
const generateTransactionId = () => {
    return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
};

// Format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
};

// Check if date is in past
const isPastDate = (date) => {
    const inputDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate < today;
};

// Check if time slot is valid (not in past)
const isValidTimeSlot = (date, time) => {
    const appointmentDateTime = new Date(`${date}T${time}`);
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30); // 30 min buffer
    return appointmentDateTime > now;
};

// Get appointment status badge
const getStatusBadge = (status) => {
    const badges = {
        'pending': '⏳ Pending',
        'payment_pending': '💳 Payment Pending',
        'payment_uploaded': '📸 Payment Uploaded',
        'payment_verified': '✅ Payment Verified',
        'confirmed': '✅ Confirmed',
        'completed': '✔️ Completed',
        'cancelled': '❌ Cancelled'
    };
    return badges[status] || status;
};

// Calculate age from date of birth
const calculateAge = (dob) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age;
};

// Hash password (imported from bcrypt)
const hashPassword = async (password) => {
    const bcrypt = require('bcryptjs');
    return await bcrypt.hash(password, 10);
};

// Compare password
const comparePassword = async (password, hashedPassword) => {
    const bcrypt = require('bcryptjs');
    return await bcrypt.compare(password, hashedPassword);
};

// Generate JWT token
const generateToken = (id, email, role) => {
    const jwt = require('jsonwebtoken');
    return jwt.sign(
        { id, email, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
};

// Verify token
const verifyToken = (token) => {
    const jwt = require('jsonwebtoken');
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return null;
    }
};

// Paginate results
const paginate = (page = 1, limit = 10) => {
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(parseInt(limit), 100); // Max 100 per page
    const offset = (pageNum - 1) * limitNum;
    return { pageNum, limitNum, offset };
};

// Build pagination response
const paginationResponse = (data, page, limit, total) => {
    const pageNum = Math.max(1, parseInt(page));
    const totalPages = Math.ceil(total / limit);
    
    return {
        data,
        pagination: {
            currentPage: pageNum,
            totalPages,
            totalRecords: total,
            limit
        }
    };
};

// Sanitize doctor response (remove sensitive info)
const sanitizeDoctorResponse = (doctor) => {
    const { password, ...rest } = doctor;
    return rest;
};

// Sanitize patient response
const sanitizePatientResponse = (patient) => {
    const { password, ...rest } = patient;
    return rest;
};

// Build error response
const errorResponse = (message, statusCode = 500, errors = null) => {
    return {
        success: false,
        message,
        ...(errors && { errors })
    };
};

// Build success response
const successResponse = (message, data = null, statusCode = 200) => {
    return {
        success: true,
        message,
        ...(data && { data })
    };
};

module.exports = {
    generateAppointmentId,
    generateTransactionId,
    formatCurrency,
    isPastDate,
    isValidTimeSlot,
    getStatusBadge,
    calculateAge,
    hashPassword,
    comparePassword,
    generateToken,
    verifyToken,
    paginate,
    paginationResponse,
    sanitizeDoctorResponse,
    sanitizePatientResponse,
    errorResponse,
    successResponse
};
