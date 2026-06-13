const { pool } = require('../config/db');
const { paginate, paginationResponse } = require('../utils/helpers');

// @desc    Upload payment screenshot
// @route   POST /api/payments/upload/:appointment_id
exports.uploadPaymentScreenshot = async (req, res) => {
    const { appointment_id } = req.params;
    const { amount, transaction_id, screenshot_path, payment_method } = req.body;
    const patient_user_id = req.user.id;
    
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // Check if appointment exists and belongs to patient
        const [appointments] = await connection.execute(
            `SELECT a.id, a.status, p.user_id as patient_user_id, a.consultation_fee
             FROM appointments a
             JOIN patients p ON a.patient_id = p.id
             WHERE a.id = ?`,
            [appointment_id]
        );
        
        if (appointments.length === 0) {
            await connection.rollback();
            return res.status(404).json({ 
                success: false,
                error: 'Appointment not found' 
            });
        }
        
        if (appointments[0].patient_user_id !== patient_user_id) {
            await connection.rollback();
            return res.status(403).json({ 
                success: false,
                error: 'Not authorized' 
            });
        }
        
        if (appointments[0].status !== 'payment_pending') {
            await connection.rollback();
            return res.status(400).json({ 
                success: false,
                error: 'Payment already processed' 
            });
        }
        
        // Insert payment record
        const [result] = await connection.execute(
            `INSERT INTO payments (appointment_id, amount, screenshot_path, transaction_id, status, payment_method) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [appointment_id, amount, screenshot_path, transaction_id, 'pending', payment_method || 'manual']
        );
        
        // Update appointment status
        await connection.execute(
            'UPDATE appointments SET status = ? WHERE id = ?',
            ['payment_uploaded', appointment_id]
        );
        
        await connection.commit();
        
        res.status(201).json({
            success: true,
            message: 'Payment screenshot uploaded. Waiting for assistant verification.',
            payment_id: result.insertId,
            status: 'payment_uploaded'
        });
        
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    } finally {
        connection.release();
    }
};

// @desc    Verify payment (Assistant/Admin only)
// @route   PUT /api/payments/verify/:payment_id
exports.verifyPayment = async (req, res) => {
    const { payment_id } = req.params;
    const { status, remarks } = req.body;
    const verifier_user_id = req.user.id;
    
    if (!['verified', 'rejected'].includes(status)) {
        return res.status(400).json({ 
            success: false,
            error: 'Invalid status. Must be verified or rejected' 
        });
    }
    
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // Get payment details
        const [payments] = await connection.execute(
            'SELECT appointment_id, status FROM payments WHERE id = ?',
            [payment_id]
        );
        
        if (payments.length === 0) {
            await connection.rollback();
            return res.status(404).json({ 
                success: false,
                error: 'Payment not found' 
            });
        }
        
        if (payments[0].status !== 'pending') {
            await connection.rollback();
            return res.status(400).json({ 
                success: false,
                error: 'Payment already processed' 
            });
        }
        
        const appointment_id = payments[0].appointment_id;
        
        // Update payment
        await connection.execute(
            `UPDATE payments SET status = ?, verified_by = ?, verified_at = NOW(), remarks = ? 
             WHERE id = ?`,
            [status, verifier_user_id, remarks || null, payment_id]
        );
        
        // Update appointment status based on payment verification
        const newAppointmentStatus = status === 'verified' ? 'payment_verified' : 'payment_pending';
        await connection.execute(
            'UPDATE appointments SET status = ? WHERE id = ?',
            [newAppointmentStatus, appointment_id]
        );
        
        await connection.commit();
        
        res.json({
            success: true,
            message: `Payment ${status} successfully`,
            payment_status: status,
            appointment_status: newAppointmentStatus
        });
        
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    } finally {
        connection.release();
    }
};

// @desc    Get payment status
// @route   GET /api/payments/status/:appointment_id
exports.getPaymentStatus = async (req, res) => {
    const { appointment_id } = req.params;
    const patient_user_id = req.user.id;
    
    try {
        // Verify appointment belongs to patient
        const [appointments] = await pool.execute(
            `SELECT a.id, p.user_id as patient_user_id 
             FROM appointments a
             JOIN patients p ON a.patient_id = p.id
             WHERE a.id = ?`,
            [appointment_id]
        );
        
        if (appointments.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Appointment not found' 
            });
        }
        
        if (appointments[0].patient_user_id !== patient_user_id && req.user.role !== 'admin') {
            return res.status(403).json({ 
                success: false,
                error: 'Not authorized' 
            });
        }
        
        // Get payment details
        const [payments] = await pool.execute(
            `SELECT p.*, u.name as verified_by_name 
             FROM payments p
             LEFT JOIN users u ON p.verified_by = u.id
             WHERE p.appointment_id = ?`,
            [appointment_id]
        );
        
        if (payments.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Payment record not found' 
            });
        }
        
        res.json({
            success: true,
            payment: payments[0]
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get all pending payments (Assistant/Admin)
// @route   GET /api/payments/pending
exports.getPendingPayments = async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    
    try {
        const { offset, limitNum } = paginate(page, limit);
        
        // Get total count
        const [countResult] = await pool.execute(
            'SELECT COUNT(*) as total FROM payments WHERE status = "pending"'
        );
        
        const total = countResult[0].total;
        
        // Get pending payments
        const [payments] = await pool.execute(
            `SELECT p.*, u.name as patient_name, d.user_id as doctor_user_id, du.name as doctor_name, a.appointment_date, a.appointment_time
             FROM payments p
             JOIN appointments a ON p.appointment_id = a.id
             JOIN patients pat ON a.patient_id = pat.id
             JOIN users u ON pat.user_id = u.id
             JOIN doctors d ON a.doctor_id = d.id
             JOIN users du ON d.user_id = du.id
             WHERE p.status = 'pending'
             ORDER BY p.created_at ASC
             LIMIT ? OFFSET ?`,
            [limitNum, offset]
        );
        
        res.json({
            success: true,
            ...paginationResponse(payments, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get payment history
// @route   GET /api/payments/history
exports.getPaymentHistory = async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    const patient_user_id = req.user.id;
    
    try {
        // Get patient profile
        const [patients] = await pool.execute(
            'SELECT id FROM patients WHERE user_id = ?',
            [patient_user_id]
        );
        
        if (patients.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Patient profile not found' 
            });
        }
        
        const patient_id = patients[0].id;
        const { offset, limitNum } = paginate(page, limit);
        
        // Get total count
        const [countResult] = await pool.execute(
            `SELECT COUNT(*) as total FROM payments p
             JOIN appointments a ON p.appointment_id = a.id
             WHERE a.patient_id = ?`,
            [patient_id]
        );
        
        const total = countResult[0].total;
        
        // Get payment history
        const [payments] = await pool.execute(
            `SELECT p.*, du.name as doctor_name, a.appointment_date, a.appointment_time, u.name as verified_by_name
             FROM payments p
             JOIN appointments a ON p.appointment_id = a.id
             JOIN doctors d ON a.doctor_id = d.id
             JOIN users du ON d.user_id = du.id
             LEFT JOIN users u ON p.verified_by = u.id
             WHERE a.patient_id = ?
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [patient_id, limitNum, offset]
        );
        
        res.json({
            success: true,
            ...paginationResponse(payments, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};