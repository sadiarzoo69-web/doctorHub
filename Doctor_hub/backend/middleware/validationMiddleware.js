const { body, validationResult, param } = require('express-validator');

// Validation middleware wrapper
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array().map(err => ({
                field: err.param,
                message: err.msg
            }))
        });
    }
    next();
};

// Auth Validations
const authValidations = {
    register: [
        body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
        body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
        body('role').optional().isIn(['patient', 'doctor', 'assistant']).withMessage('Invalid role'),
        validate
    ],
    
    login: [
        body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
        body('password').notEmpty().withMessage('Password is required'),
        validate
    ],
    
    forgotPassword: [
        body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
        validate
    ],
    
    resetPassword: [
        body('token').notEmpty().withMessage('Reset token is required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        validate
    ]
};

// Doctor Validations
const doctorValidations = {
    create: [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('specialization').notEmpty().withMessage('Specialization is required'),
        body('license_number').notEmpty().withMessage('License number is required'),
        body('treatment_type').isIn(['Allopathic', 'Homeopathic', 'Herbal']).withMessage('Invalid treatment type'),
        body('experience_years').isInt({ min: 0 }).withMessage('Experience years must be a positive number'),
        body('consultation_fee').isDecimal().withMessage('Consultation fee must be a decimal number'),
        validate
    ],
    
    update: [
        body('specialization').optional().notEmpty().withMessage('Specialization cannot be empty'),
        body('experience_years').optional().isInt({ min: 0 }).withMessage('Experience years must be positive'),
        body('consultation_fee').optional().isDecimal().withMessage('Consultation fee must be decimal'),
        validate
    ]
};

// Appointment Validations
const appointmentValidations = {
    book: [
        body('doctor_id').isInt().withMessage('Doctor ID must be an integer'),
        body('clinic_id').optional().isInt().withMessage('Clinic ID must be an integer'),
        body('appointment_date').isISO8601().withMessage('Valid date is required'),
        body('appointment_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time (HH:MM) is required'),
        body('symptoms').optional().trim(),
        validate
    ]
};

// Payment Validations
const paymentValidations = {
    upload: [
        body('amount').isDecimal().withMessage('Amount must be a decimal number'),
        body('transaction_id').trim().notEmpty().withMessage('Transaction ID is required'),
        body('screenshot_path').optional().trim(),
        validate
    ],
    
    verify: [
        body('status').isIn(['verified', 'rejected']).withMessage('Status must be verified or rejected'),
        body('remarks').optional().trim(),
        validate
    ]
};

// Medical History Validations
const historyValidations = {
    add: [
        body('patient_id').isInt().withMessage('Patient ID must be an integer'),
        body('history_type').isIn(['visit', 'diagnosis', 'symptoms', 'treatment', 'test_result', 'allergy', 'procedure']).withMessage('Invalid history type'),
        body('title').trim().notEmpty().withMessage('Title is required'),
        body('description').trim().notEmpty().withMessage('Description is required'),
        validate
    ]
};

module.exports = {
    authValidations,
    doctorValidations,
    appointmentValidations,
    paymentValidations,
    historyValidations,
    validate
};
