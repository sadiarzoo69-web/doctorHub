const { pool } = require('../config/db');
const { paginate, paginationResponse } = require('../utils/helpers');

// @desc    Add prescription (Doctor only)
// @route   POST /api/prescriptions
exports.addPrescription = async (req, res) => {
    const { appointment_id, patient_id, medicine_name, dosage, frequency, duration, instructions } = req.body;
    const doctor_user_id = req.user.id;
    
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // Verify doctor exists
        const [doctors] = await connection.execute(
            'SELECT id FROM doctors WHERE user_id = ?',
            [doctor_user_id]
        );
        
        if (doctors.length === 0) {
            await connection.rollback();
            return res.status(404).json({ 
                success: false,
                error: 'Doctor profile not found' 
            });
        }
        
        const doctor_id = doctors[0].id;
        
        // Verify appointment exists and belongs to patient
        const [appointments] = await connection.execute(
            `SELECT a.id, a.status, p.id as patient_record_id 
             FROM appointments a
             JOIN patients p ON a.patient_id = p.id
             WHERE a.id = ? AND a.doctor_id = ?`,
            [appointment_id, doctor_id]
        );
        
        if (appointments.length === 0) {
            await connection.rollback();
            return res.status(404).json({ 
                success: false,
                error: 'Appointment not found or not your patient' 
            });
        }
        
        const patientRecordId = appointments[0].patient_record_id;
        
        // Insert prescription record
        const [result] = await connection.execute(
            `INSERT INTO prescriptions (appointment_id, patient_id, doctor_id, medicine_name, dosage, frequency, duration, instructions) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [appointment_id, patientRecordId, doctor_id, medicine_name, dosage, frequency || null, duration || null, instructions || null]
        );

        // Also create an immutable medical_history record for compliance
        // Scenario requirement: "Doctor prescription -> medical history save"
        const descriptionParts = [];
        descriptionParts.push(`${medicine_name} ${dosage}`.trim());
        if (frequency) descriptionParts.push(`Frequency: ${frequency}`);
        if (duration) descriptionParts.push(`Duration: ${duration}`);
        if (instructions) descriptionParts.push(`Instructions: ${instructions}`);
        const historyDescription = descriptionParts.join(' | ');

        await connection.execute(
            `INSERT INTO medical_history (patient_id, doctor_id, appointment_id, history_type, title, description, file_path) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [patientRecordId, doctor_id, appointment_id, 'treatment', medicine_name || 'Prescription', historyDescription, null]
        );

        await connection.commit();
        
        res.status(201).json({
            success: true,
            message: 'Prescription added successfully (IMMUTABLE - Cannot be deleted or modified)',
            prescription: {
                id: result.insertId,
                appointment_id,
                patient_id: patientRecordId,
                doctor_id,
                medicine_name,
                dosage,
                frequency,
                duration,
                instructions,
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

// @desc    Get prescriptions for patient
// @route   GET /api/prescriptions/patient/:patient_id
exports.getPatientPrescriptions = async (req, res) => {
    const { patient_id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    try {
        // Get patient's user_id to check permissions
        const [patients] = await pool.execute(
            'SELECT user_id FROM patients WHERE id = ?',
            [patient_id]
        );
        
        if (patients.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Patient not found' 
            });
        }
        
        // Check permissions
        if (req.user.role === 'patient' && req.user.id !== patients[0].user_id) {
            return res.status(403).json({ 
                success: false,
                error: 'Cannot view other patients prescriptions' 
            });
        }
        
        const { offset, limitNum } = paginate(page, limit);
        
        // Get total count
        const [countResult] = await pool.execute(
            'SELECT COUNT(*) as total FROM prescriptions WHERE patient_id = ?',
            [patient_id]
        );
        
        const total = countResult[0].total;
        
        // Get prescriptions
        const [prescriptions] = await pool.execute(
            `SELECT p.*, u.name as doctor_name, d.specialization, a.appointment_date
             FROM prescriptions p
             JOIN doctors d ON p.doctor_id = d.id
             JOIN users u ON d.user_id = u.id
             JOIN appointments a ON p.appointment_id = a.id
             WHERE p.patient_id = ?
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [patient_id, limitNum, offset]
        );
        
        res.json({
            success: true,
            message: '⚠️ Prescriptions are READ-ONLY. Cannot be deleted or modified.',
            ...paginationResponse(prescriptions, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get my prescriptions (Patient endpoint)
// @route   GET /api/prescriptions/my-prescriptions
exports.getMyPrescriptions = async (req, res) => {
    const patient_user_id = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    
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
            'SELECT COUNT(*) as total FROM prescriptions WHERE patient_id = ?',
            [patient_id]
        );
        
        const total = countResult[0].total;
        
        // Get prescriptions
        const [prescriptions] = await pool.execute(
            `SELECT p.*, u.name as doctor_name, d.specialization, a.appointment_date, a.appointment_time
             FROM prescriptions p
             JOIN doctors d ON p.doctor_id = d.id
             JOIN users u ON d.user_id = u.id
             JOIN appointments a ON p.appointment_id = a.id
             WHERE p.patient_id = ?
             ORDER BY p.created_at DESC
             LIMIT ? OFFSET ?`,
            [patient_id, limitNum, offset]
        );
        
        res.json({
            success: true,
            message: '⚠️ Prescriptions are READ-ONLY. Cannot be deleted or modified.',
            ...paginationResponse(prescriptions, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get prescriptions for appointment
// @route   GET /api/prescriptions/appointment/:appointment_id
exports.getAppointmentPrescriptions = async (req, res) => {
    const { appointment_id } = req.params;
    
    try {
        const [prescriptions] = await pool.execute(
            `SELECT p.*, u.name as doctor_name, d.specialization
             FROM prescriptions p
             JOIN doctors d ON p.doctor_id = d.id
             JOIN users u ON d.user_id = u.id
             WHERE p.appointment_id = ?
             ORDER BY p.created_at ASC`,
            [appointment_id]
        );
        
        res.json({
            success: true,
            data: prescriptions
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get single prescription
// @route   GET /api/prescriptions/:prescription_id
exports.getSinglePrescription = async (req, res) => {
    const { prescription_id } = req.params;
    
    try {
        const [prescriptions] = await pool.execute(
            `SELECT p.*, u.name as doctor_name, d.specialization, pu.name as patient_name
             FROM prescriptions p
             JOIN doctors d ON p.doctor_id = d.id
             JOIN users u ON d.user_id = u.id
             JOIN patients pat ON p.patient_id = pat.id
             JOIN users pu ON pat.user_id = pu.id
             WHERE p.id = ?`,
            [prescription_id]
        );
        
        if (prescriptions.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Prescription not found' 
            });
        }
        
        const prescription = prescriptions[0];
        
        // Check permissions
        if (req.user.role === 'patient') {
            const [patients] = await pool.execute(
                'SELECT user_id FROM patients WHERE id = ?',
                [prescription.patient_id]
            );
            
            if (patients[0].user_id !== req.user.id) {
                return res.status(403).json({ 
                    success: false,
                    error: 'Cannot view other patients prescriptions' 
                });
            }
        }
        
        res.json({
            success: true,
            data: prescription
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Prevent prescription deletion (middleware alternative)
exports.preventDelete = (req, res) => {
    res.status(403).json({ 
        success: false,
        error: 'Prescriptions cannot be deleted for compliance reasons' 
    });
};

// @desc    Prevent prescription update (middleware alternative)
exports.preventUpdate = (req, res) => {
    res.status(403).json({ 
        success: false,
        error: 'Prescriptions cannot be modified for compliance reasons' 
    });
};
