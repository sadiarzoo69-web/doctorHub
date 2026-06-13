const { pool } = require('../config/db');
const { paginate, paginationResponse } = require('../utils/helpers');

// @desc    Get all doctors
// @route   GET /api/doctors
exports.getAllDoctors = async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    
    try {
        const { offset, limitNum } = paginate(page, limit);
        
        // Get total count
        const [countResult] = await pool.execute(
            'SELECT COUNT(*) as total FROM doctors WHERE is_available = TRUE'
        );
        
        const total = countResult[0].total;
        
        // Get doctors
        const [doctors] = await pool.execute(`
            SELECT d.*, u.name, u.email, u.phone, u.profile_pic
            FROM doctors d
            JOIN users u ON d.user_id = u.id
            WHERE d.is_available = TRUE
            ORDER BY d.average_rating DESC, d.total_patients DESC
            LIMIT ? OFFSET ?
        `, [limitNum, offset]);
        
        res.json({ 
            success: true, 
            ...paginationResponse(doctors, page, limit, total)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get single doctor
// @route   GET /api/doctors/:doctor_id
exports.getSingleDoctor = async (req, res) => {
    const { doctor_id } = req.params;
    
    try {
        const [doctors] = await pool.execute(`
            SELECT d.*, u.name, u.email, u.phone, u.profile_pic
            FROM doctors d
            JOIN users u ON d.user_id = u.id
            WHERE d.id = ?
        `, [doctor_id]);
        
        if (doctors.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Doctor not found' 
            });
        }
        
        const doctor = doctors[0];
        
        // Get clinics
        const [clinics] = await pool.execute(
            'SELECT * FROM clinics WHERE doctor_id = ?',
            [doctor_id]
        );
        
        // Get schedules
        const [schedules] = await pool.execute(
            'SELECT * FROM doctor_schedules WHERE doctor_id = ? ORDER BY day_of_week',
            [doctor_id]
        );
        
        doctor.clinics = clinics;
        doctor.schedules = schedules;
        
        res.json({ 
            success: true, 
            doctor 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get doctors by disease
// @route   GET /api/doctors/disease/:disease
exports.getDoctorsByDisease = async (req, res) => {
    const { disease } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    try {
        const { offset, limitNum } = paginate(page, limit);
        
        // Get total count
        const [countResult] = await pool.execute(
            'SELECT COUNT(*) as total FROM doctors WHERE disease_type LIKE ? AND is_available = TRUE',
            [`%${disease}%`]
        );
        
        const total = countResult[0].total;
        
        // Get doctors
        const [doctors] = await pool.execute(`
            SELECT d.*, u.name, u.email, u.phone, u.profile_pic
            FROM doctors d
            JOIN users u ON d.user_id = u.id
            WHERE d.disease_type LIKE ? AND d.is_available = TRUE
            ORDER BY d.average_rating DESC
            LIMIT ? OFFSET ?
        `, [`%${disease}%`, limitNum, offset]);
        
        res.json({ 
            success: true, 
            ...paginationResponse(doctors, page, limit, total)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get doctors by treatment type
// @route   GET /api/doctors/treatment/:type
exports.getDoctorsByTreatmentType = async (req, res) => {
    const { type } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const validTypes = ['Allopathic', 'Homeopathic', 'Herbal'];
    if (!validTypes.includes(type)) {
        return res.status(400).json({ 
            success: false,
            error: 'Invalid treatment type. Must be Allopathic, Homeopathic, or Herbal' 
        });
    }
    
    try {
        const { offset, limitNum } = paginate(page, limit);
        
        // Get total count
        const [countResult] = await pool.execute(
            'SELECT COUNT(*) as total FROM doctors WHERE treatment_type = ? AND is_available = TRUE',
            [type]
        );
        
        const total = countResult[0].total;
        
        // Get doctors
        const [doctors] = await pool.execute(`
            SELECT d.*, u.name, u.email, u.phone, u.profile_pic
            FROM doctors d
            JOIN users u ON d.user_id = u.id
            WHERE d.treatment_type = ? AND d.is_available = TRUE
            ORDER BY d.average_rating DESC
            LIMIT ? OFFSET ?
        `, [type, limitNum, offset]);
        
        res.json({ 
            success: true, 
            ...paginationResponse(doctors, page, limit, total)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Search doctors by name/specialization
// @route   GET /api/doctors/search?q=query
exports.searchDoctors = async (req, res) => {
    const { q } = req.query;
    const { page = 1, limit = 10 } = req.query;
    
    if (!q || q.trim().length === 0) {
        return res.status(400).json({ 
            success: false,
            error: 'Search query is required' 
        });
    }
    
    try {
        const { offset, limitNum } = paginate(page, limit);
        const searchQuery = `%${q}%`;
        
        // Get total count
        const [countResult] = await pool.execute(
            `SELECT COUNT(*) as total FROM doctors d
             JOIN users u ON d.user_id = u.id
             WHERE (u.name LIKE ? OR d.specialization LIKE ? OR d.disease_type LIKE ?)
             AND d.is_available = TRUE`,
            [searchQuery, searchQuery, searchQuery]
        );
        
        const total = countResult[0].total;
        
        // Get doctors
        const [doctors] = await pool.execute(`
            SELECT d.*, u.name, u.email, u.phone, u.profile_pic
            FROM doctors d
            JOIN users u ON d.user_id = u.id
            WHERE (u.name LIKE ? OR d.specialization LIKE ? OR d.disease_type LIKE ?)
            AND d.is_available = TRUE
            ORDER BY d.average_rating DESC
            LIMIT ? OFFSET ?
        `, [searchQuery, searchQuery, searchQuery, limitNum, offset]);
        
        res.json({ 
            success: true, 
            ...paginationResponse(doctors, page, limit, total)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/profile
exports.updateDoctorProfile = async (req, res) => {
    const { specialization, disease_type, treatment_type, license_number, experience_years, bio, qualifications, consultation_fee } = req.body;
    const doctor_user_id = req.user.id;
    
    try {
        // Get doctor record
        const [doctors] = await pool.execute(
            'SELECT id FROM doctors WHERE user_id = ?',
            [doctor_user_id]
        );
        
        if (doctors.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Doctor profile not found' 
            });
        }
        
        const doctor_id = doctors[0].id;
        
        // Update doctor profile
        await pool.execute(
            `UPDATE doctors SET specialization = ?, disease_type = ?, treatment_type = ?, 
             license_number = ?, experience_years = ?, bio = ?, qualifications = ?, 
             consultation_fee = ? WHERE id = ?`,
            [specialization || null, disease_type || null, treatment_type, license_number, 
             experience_years || null, bio || null, qualifications || null, consultation_fee, doctor_id]
        );
        
        res.json({
            success: true,
            message: 'Doctor profile updated successfully'
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Toggle doctor availability
// @route   PUT /api/doctors/availability
exports.toggleAvailability = async (req, res) => {
    const { is_available } = req.body;
    const doctor_user_id = req.user.id;
    
    try {
        // Get doctor record
        const [doctors] = await pool.execute(
            'SELECT id FROM doctors WHERE user_id = ?',
            [doctor_user_id]
        );
        
        if (doctors.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Doctor profile not found' 
            });
        }
        
        const doctor_id = doctors[0].id;
        
        // Update availability
        await pool.execute(
            'UPDATE doctors SET is_available = ? WHERE id = ?',
            [is_available, doctor_id]
        );
        
        res.json({
            success: true,
            message: `Availability updated to ${is_available ? 'Available' : 'Unavailable'}`
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};