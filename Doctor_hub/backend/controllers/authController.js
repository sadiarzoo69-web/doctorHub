const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id, email, role) => {
    return jwt.sign(
        { id, email, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
};

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
    const { name, email, password, phone, role } = req.body;
    
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        
        // Check if user exists
        const [existing] = await connection.execute(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );
        
        if (existing.length > 0) {
            await connection.rollback();
            return res.status(400).json({ 
                success: false,
                error: 'Email already registered' 
            });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Insert user
        const [result] = await connection.execute(
            'INSERT INTO users (name, email, password, phone, role, email_verified) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone, role || 'patient', role === 'patient']
        );
        
        const userId = result.insertId;
        
        // If role is patient, create patient profile
        if (role === 'patient' || !role) {
            await connection.execute(
                'INSERT INTO patients (user_id) VALUES (?)',
                [userId]
            );
        }
        
        // If role is doctor, need additional info later
        if (role === 'doctor') {
            await connection.execute(
                'INSERT INTO doctors (user_id, is_available) VALUES (?, ?)',
                [userId, false]
            );
        }
        
        await connection.commit();
        
        const token = generateToken(userId, email, role || 'patient');
        
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                id: userId,
                name,
                email,
                phone,
                role: role || 'patient'
            }
        });
        
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error during registration' 
        });
    } finally {
        connection.release();
    }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
    const { email, password } = req.body;
    
    try {
        const [users] = await pool.execute(
            'SELECT id, name, email, password, phone, role FROM users WHERE email = ? AND is_active = TRUE',
            [email]
        );
        
        if (users.length === 0) {
            return res.status(401).json({ 
                success: false,
                error: 'Invalid email or password' 
            });
        }
        
        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            return res.status(401).json({ 
                success: false,
                error: 'Invalid email or password' 
            });
        }
        
        const token = generateToken(user.id, user.email, user.role);
        
        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
exports.getCurrentUser = async (req, res) => {
    try {
        const [users] = await pool.execute(
            'SELECT id, name, email, phone, profile_pic, role FROM users WHERE id = ?',
            [req.user.id]
        );
        
        if (users.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'User not found' 
            });
        }
        
        const user = users[0];
        
        // Get additional profile info based on role
        let profileData = { ...user };
        
        if (user.role === 'patient') {
            const [patients] = await pool.execute(
                'SELECT * FROM patients WHERE user_id = ?',
                [req.user.id]
            );
            if (patients.length > 0) {
                profileData.patient_profile = patients[0];
            }
        } else if (user.role === 'doctor') {
            const [doctors] = await pool.execute(
                'SELECT * FROM doctors WHERE user_id = ?',
                [req.user.id]
            );
            if (doctors.length > 0) {
                profileData.doctor_profile = doctors[0];
            }
        }
        
        res.json({
            success: true,
            user: profileData
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
    const { name, phone, profile_pic } = req.body;
    
    try {
        const [result] = await pool.execute(
            'UPDATE users SET name = ?, phone = ?, profile_pic = ? WHERE id = ?',
            [name || null, phone || null, profile_pic || null, req.user.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'User not found' 
            });
        }
        
        res.json({
            success: true,
            message: 'Profile updated successfully'
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Change password
// @route   POST /api/auth/change-password
exports.changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    
    try {
        const [users] = await pool.execute(
            'SELECT password FROM users WHERE id = ?',
            [req.user.id]
        );
        
        if (users.length === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'User not found' 
            });
        }
        
        const isMatch = await bcrypt.compare(oldPassword, users[0].password);
        
        if (!isMatch) {
            return res.status(401).json({ 
                success: false,
                error: 'Old password is incorrect' 
            });
        }
        
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        await pool.execute(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, req.user.id]
        );
        
        res.json({
            success: true,
            message: 'Password changed successfully'
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            success: false,
            error: 'Server error' 
        });
    }
};

// @desc    Logout user
// @route   POST /api/auth/logout
exports.logout = async (req, res) => {
    res.json({
        success: true,
        message: 'Logout successful'
    });
};