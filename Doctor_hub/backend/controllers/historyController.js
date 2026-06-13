const { pool } = require('../config/db');
const { paginate, paginationResponse } = require('../utils/helpers');

// @desc    Add medical history record (Doctor only)
// @route   POST /api/history
exports.addMedicalHistory = async (req, res) => {
    const { patient_id, appointment_id, history_type, title, description, file_path } = req.body;
    const doctor_id = req.user.id;
    
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // Verify doctor exists
        const [doctors] = await connection.execute(
            'SELECT id FROM doctors WHERE user_id = ?',
            [doctor_id]
        );
        
        if (doctors.length === 0) {
            await connection.rollback();
            return res.status(404).json({ 
                success: false,
                error: 'Doctor profile not found' 
            });
        }
        
        const doctor_record_id = doctors[0].id;
        
        // Verify patient exists
        const [patients] = await connection.execute(
            'SELECT id FROM patients WHERE id = ?',
            [patient_id]
        );
        
        if (patients.length === 0) {
            await connection.rollback();
            return res.status(404).json({ 
                success: false,
                error: 'Patient not found' 
            });
        }
        
        // Insert medical history record
        const [result] = await connection.execute(
            `INSERT INTO medical_history (patient_id, doctor_id, appointment_id, history_type, title, description, file_path) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [patient_id, doctor_record_id, appointment_id || null, history_type, title, description, file_path || null]
        );
        
        await connection.commit();
        
        res.status(201).json({
            success: true,
            message: 'Medical history record added successfully (IMMUTABLE - Cannot be deleted)',
            history: {
                id: result.insertId,
                patient_id,
                doctor_id: doctor_record_id,
                history_type,
                title,
                description,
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

// @desc    Get patient's medical history
// @route   GET /api/history/patient/:patient_id
exports.getPatientHistory = async (req, res) => {
    const { patient_id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    try {
        // Check if requester is the patient or a doctor/admin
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
        
        const patientUserId = patients[0].user_id;
        
        // Check permissions
        if (req.user.role === 'patient' && req.user.id !== patientUserId) {
            return res.status(403).json({ 
                success: false,
                error: 'Cannot view other patients medical history' 
            });
        }
        
        const { offset, limitNum } = paginate(page, limit);
        
        // Get total count
        const [countResult] = await pool.execute(
            'SELECT COUNT(*) as total FROM medical_history WHERE patient_id = ?',
            [patient_id]
        );
        
        const total = countResult[0].total;
        
        // Get history records
        const [history] = await pool.execute(
            `SELECT mh.*, u.name as doctor_name 
             FROM medical_history mh
             JOIN doctors d ON mh.doctor_id = d.id
             JOIN users u ON d.user_id = u.id
             WHERE mh.patient_id = ?
             ORDER BY mh.created_at DESC
             LIMIT ? OFFSET ?`,
            [patient_id, limitNum, offset]
        );
        
        res.json({
            success: true,
            ...paginationResponse(history, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get my medical history (Patient endpoint)
// @route   GET /api/history/my-history
exports.getMyHistory = async (req, res) => {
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
            'SELECT COUNT(*) as total FROM medical_history WHERE patient_id = ?',
            [patient_id]
        );
        
        const total = countResult[0].total;
        
        // Get history records
        const [history] = await pool.execute(
            `SELECT mh.*, u.name as doctor_name, d.specialization 
             FROM medical_history mh
             JOIN doctors d ON mh.doctor_id = d.id
             JOIN users u ON d.user_id = u.id
             WHERE mh.patient_id = ?
             ORDER BY mh.created_at DESC
             LIMIT ? OFFSET ?`,
            [patient_id, limitNum, offset]
        );
        
        res.json({
            success: true,
            message: '⚠️ Medical history is READ-ONLY. Records cannot be deleted or modified.',
            ...paginationResponse(history, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get single history record
// @route   GET /api/history/:history_id
exports.getHistoryRecord = async (req, res) => {
    const { history_id } = req.params;
    
    try {
        const [history] = await pool.execute(
            `SELECT mh.*, u.name as doctor_name, d.specialization, p.user_id as patient_user_id
             FROM medical_history mh
             JOIN doctors d ON mh.doctor_id = d.id
             JOIN users u ON d.user_id = u.id
             JOIN patients p ON mh.patient_id = p.id
             WHERE mh.id = ?`,
            [history_id]
        );
        
        if (history.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'History record not found' 
            });
        }
        
        const record = history[0];
        
        // Check permissions
        if (req.user.role === 'patient' && req.user.id !== record.patient_user_id) {
            return res.status(403).json({ 
                success: false,
                error: 'Cannot view other patients records' 
            });
        }
        
        res.json({
            success: true,
            data: record
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get doctor's patient history (Doctor endpoint)
// @route   GET /api/history/doctor/:doctor_id
exports.getDoctorPatientHistory = async (req, res) => {
    const { doctor_id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    try {
        // Verify doctor exists and belongs to requesting user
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
        
        const { offset, limitNum } = paginate(page, limit);
        
        // Get total count
        const [countResult] = await pool.execute(
            'SELECT COUNT(*) as total FROM medical_history WHERE doctor_id = ?',
            [doctor_id]
        );
        
        const total = countResult[0].total;
        
        // Get history records
        const [history] = await pool.execute(
            `SELECT mh.*, u.name as patient_name, p.date_of_birth, p.blood_group
             FROM medical_history mh
             JOIN patients p ON mh.patient_id = p.id
             JOIN users u ON p.user_id = u.id
             WHERE mh.doctor_id = ?
             ORDER BY mh.created_at DESC
             LIMIT ? OFFSET ?`,
            [doctor_id, limitNum, offset]
        );
        
        res.json({
            success: true,
            ...paginationResponse(history, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get all medical history (Admin endpoint)
// @route   GET /api/history/admin/all
exports.getAllHistory = async (req, res) => {
    const { page = 1, limit = 10, patient_id, doctor_id } = req.query;
    
    try {
        const { offset, limitNum } = paginate(page, limit);
        
        let whereClause = '1=1';
        let params = [];
        
        if (patient_id) {
            whereClause += ' AND mh.patient_id = ?';
            params.push(patient_id);
        }
        
        if (doctor_id) {
            whereClause += ' AND mh.doctor_id = ?';
            params.push(doctor_id);
        }
        
        // Get total count
        const countQuery = `SELECT COUNT(*) as total FROM medical_history mh WHERE ${whereClause}`;
        const [countResult] = await pool.execute(countQuery, params);
        const total = countResult[0].total;
        
        // Get history records
        const query = `
            SELECT mh.*, u.name as doctor_name, pu.name as patient_name
            FROM medical_history mh
            JOIN doctors d ON mh.doctor_id = d.id
            JOIN users u ON d.user_id = u.id
            JOIN patients p ON mh.patient_id = p.id
            JOIN users pu ON p.user_id = pu.id
            WHERE ${whereClause}
            ORDER BY mh.created_at DESC
            LIMIT ? OFFSET ?
        `;
        
        params.push(limitNum, offset);
        
        const [history] = await pool.execute(query, params);
        
        res.json({
            success: true,
            ...paginationResponse(history, page, limit, total)
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};
