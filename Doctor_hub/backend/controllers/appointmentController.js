const { pool } = require('../config/db');
const { generateAppointmentId, isValidTimeSlot, paginate, paginationResponse } = require('../utils/helpers');

// @desc    Book appointment
// @route   POST /api/appointments
exports.bookAppointment = async (req, res) => {
    const { doctor_id, clinic_id, appointment_date, appointment_time, symptoms, notes } = req.body;
    const patient_user_id = req.user.id;
    
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // Get patient record
        const [patients] = await connection.execute(
            'SELECT id FROM patients WHERE user_id = ?',
            [patient_user_id]
        );
        
        if (patients.length === 0) {
            await connection.rollback();
            return res.status(404).json({ 
                success: false,
                error: 'Patient profile not found' 
            });
        }
        
        const patient_id = patients[0].id;
        
        // Check if doctor exists and is available
        const [doctors] = await connection.execute(
            'SELECT id, consultation_fee FROM doctors WHERE id = ? AND is_available = TRUE',
            [doctor_id]
        );
        
        if (doctors.length === 0) {
            await connection.rollback();
            return res.status(404).json({ 
                success: false,
                error: 'Doctor not available' 
            });
        }
        
        const doctorInfo = doctors[0];
        
        // Validate time slot
        if (!isValidTimeSlot(appointment_date, appointment_time)) {
            await connection.rollback();
            return res.status(400).json({ 
                success: false,
                error: 'Cannot book appointment in the past or less than 30 minutes from now' 
            });
        }
        
        // Check if slot is already booked
        const [existing] = await connection.execute(
            `SELECT id FROM appointments 
             WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? 
             AND status NOT IN ('cancelled')`,
            [doctor_id, appointment_date, appointment_time]
        );
        
        if (existing.length > 0) {
            await connection.rollback();
            return res.status(400).json({ 
                success: false,
                error: 'Time slot already booked. Please choose another time' 
            });
        }
        
        // Create appointment
        const appointmentId = generateAppointmentId();
        const [result] = await connection.execute(
            `INSERT INTO appointments (appointment_id, patient_id, doctor_id, clinic_id, 
             appointment_date, appointment_time, symptoms, notes, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [appointmentId, patient_id, doctor_id, clinic_id || null, 
             appointment_date, appointment_time, symptoms || null, notes || null, 'payment_pending']
        );
        
        await connection.commit();
        
        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully. Please upload payment screenshot.',
            appointment: {
                id: result.insertId,
                appointment_id: appointmentId,
                patient_id,
                doctor_id,
                appointment_date,
                appointment_time,
                consultation_fee: doctorInfo.consultation_fee,
                status: 'payment_pending',
                created_at: new Date()
            }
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

// @desc    Get patient appointments
// @route   GET /api/appointments/my-appointments
exports.getMyAppointments = async (req, res) => {
    const { page = 1, limit = 10, status } = req.query;
    
    try {
        const [patients] = await pool.execute(
            'SELECT id FROM patients WHERE user_id = ?',
            [req.user.id]
        );
        
        if (patients.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Patient profile not found' 
            });
        }
        
        const patient_id = patients[0].id;
        const { offset, limitNum } = paginate(page, limit);
        
        let whereClause = 'WHERE a.patient_id = ?';
        let params = [patient_id];
        
        if (status) {
            whereClause += ' AND a.status = ?';
            params.push(status);
        }
        
        // Get total count
        const [countResult] = await pool.execute(
            `SELECT COUNT(*) as total FROM appointments a ${whereClause}`,
            params
        );
        
        const total = countResult[0].total;
        
        // Get appointments
        const [appointments] = await pool.execute(`
            SELECT a.*, u.name as doctor_name, d.specialization, d.treatment_type, d.consultation_fee
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN users u ON d.user_id = u.id
            ${whereClause}
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
            LIMIT ? OFFSET ?
        `, [...params, limitNum, offset]);
        
        res.json({ 
            success: true, 
            ...paginationResponse(appointments, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get doctor appointments
// @route   GET /api/appointments/doctor-appointments
exports.getDoctorAppointments = async (req, res) => {
    const { page = 1, limit = 10, status, date } = req.query;
    
    try {
        const [doctors] = await pool.execute(
            'SELECT id FROM doctors WHERE user_id = ?',
            [req.user.id]
        );
        
        if (doctors.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Doctor profile not found' 
            });
        }
        
        const doctor_id = doctors[0].id;
        const { offset, limitNum } = paginate(page, limit);
        
        let whereClause = 'WHERE a.doctor_id = ?';
        let params = [doctor_id];
        
        if (status) {
            whereClause += ' AND a.status = ?';
            params.push(status);
        }
        
        if (date) {
            whereClause += ' AND DATE(a.appointment_date) = ?';
            params.push(date);
        }
        
        // Get total count
        const [countResult] = await pool.execute(
            `SELECT COUNT(*) as total FROM appointments a ${whereClause}`,
            params
        );
        
        const total = countResult[0].total;
        
        // Get appointments
        const [appointments] = await pool.execute(`
            SELECT a.*, u.name as patient_name, p.blood_group, p.gender, p.allergies, d.consultation_fee
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN patients pat ON a.patient_id = pat.id
            JOIN users u ON pat.user_id = u.id
            LEFT JOIN patients p ON pat.id = p.id
            ${whereClause}
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
            LIMIT ? OFFSET ?
        `, [...params, limitNum, offset]);
        
        res.json({ 
            success: true,
            ...paginationResponse(appointments, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:appointment_id
exports.getSingleAppointment = async (req, res) => {
    const { appointment_id } = req.params;
    
    try {
        const [appointments] = await pool.execute(`
            SELECT a.*, u.name as doctor_name, d.specialization, d.treatment_type, 
                   pu.name as patient_name, p.blood_group, p.gender, p.allergies
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN users u ON d.user_id = u.id
            JOIN patients pat ON a.patient_id = pat.id
            JOIN users pu ON pat.user_id = pu.id
            LEFT JOIN patients p ON pat.id = p.id
            WHERE a.id = ?
        `, [appointment_id]);
        
        if (appointments.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Appointment not found' 
            });
        }
        
        const appointment = appointments[0];
        
        // Check permissions
        if (req.user.role === 'patient') {
            const [patients] = await pool.execute(
                'SELECT user_id FROM patients WHERE id = ?',
                [appointment.patient_id]
            );
            
            if (patients[0].user_id !== req.user.id) {
                return res.status(403).json({ 
                    success: false,
                    error: 'Not authorized' 
                });
            }
        } else if (req.user.role === 'doctor') {
            const [doctors] = await pool.execute(
                'SELECT user_id FROM doctors WHERE id = ?',
                [appointment.doctor_id]
            );
            
            if (doctors[0].user_id !== req.user.id) {
                return res.status(403).json({ 
                    success: false,
                    error: 'Not authorized' 
                });
            }
        }
        
        res.json({ 
            success: true, 
            appointment 
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:appointment_id
exports.cancelAppointment = async (req, res) => {
    const { appointment_id } = req.params;
    const { reason } = req.body;
    
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // Get appointment
        const [appointments] = await connection.execute(
            `SELECT a.id, a.status, a.patient_id, a.doctor_id, p.user_id as patient_user_id 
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
        
        const appointment = appointments[0];
        
        // Check permissions
        if (req.user.role === 'patient' && appointment.patient_user_id !== req.user.id) {
            await connection.rollback();
            return res.status(403).json({ 
                success: false,
                error: 'Not authorized' 
            });
        }
        
        if (appointment.status === 'cancelled' || appointment.status === 'completed') {
            await connection.rollback();
            return res.status(400).json({ 
                success: false,
                error: `Cannot cancel a ${appointment.status} appointment` 
            });
        }
        
        // Update appointment status
        await connection.execute(
            'UPDATE appointments SET status = ? WHERE id = ?',
            ['cancelled', appointment_id]
        );
        
        await connection.commit();
        
        res.json({
            success: true,
            message: 'Appointment cancelled successfully'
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

// @desc    Update appointment status (Doctor marks as completed)
// @route   PUT /api/appointments/:appointment_id
exports.updateAppointmentStatus = async (req, res) => {
    const { appointment_id } = req.params;
    const { status } = req.body;
    const doctor_user_id = req.user.id;

    const allowed = ['confirmed', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
        return res.status(400).json({ success: false, error: `Status must be one of: ${allowed.join(', ')}` });
    }

    try {
        // Verify appointment belongs to this doctor
        const [doctors] = await pool.execute('SELECT id FROM doctors WHERE user_id = ?', [doctor_user_id]);
        if (doctors.length === 0) {
            return res.status(404).json({ success: false, error: 'Doctor profile not found' });
        }
        const doctor_id = doctors[0].id;

        const [apts] = await pool.execute(
            'SELECT id, status FROM appointments WHERE id = ? AND doctor_id = ?',
            [appointment_id, doctor_id]
        );

        if (apts.length === 0) {
            return res.status(404).json({ success: false, error: 'Appointment not found or not your patient' });
        }

        await pool.execute('UPDATE appointments SET status = ? WHERE id = ?', [status, appointment_id]);

        res.json({
            success: true,
            message: `Appointment marked as ${status}`,
            appointment_id,
            status
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};