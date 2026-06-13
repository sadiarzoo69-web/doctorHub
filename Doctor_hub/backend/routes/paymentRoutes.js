const express = require('express');
const {
    uploadPaymentScreenshot,
    verifyPayment,
    getPaymentStatus,
    getPendingPayments,
    getPaymentHistory
} = require('../controllers/paymentController');
const { protect, isAssistantOrAdmin, isPatient } = require('../middleware/authMiddleware');
const { paymentValidations } = require('../middleware/validationMiddleware');
const router = express.Router();

// Patient - Upload payment screenshot
router.post('/upload/:appointment_id', protect, isPatient, paymentValidations.upload, uploadPaymentScreenshot);

// Assistant/Admin - Verify payment
router.put('/verify/:payment_id', protect, isAssistantOrAdmin, paymentValidations.verify, verifyPayment);

// Get payment status
router.get('/status/:appointment_id', protect, getPaymentStatus);

// Assistant/Admin - Get all pending payments
router.get('/pending', protect, isAssistantOrAdmin, getPendingPayments);

// Patient - Get my payment history
router.get('/history', protect, isPatient, getPaymentHistory);

module.exports = router;
