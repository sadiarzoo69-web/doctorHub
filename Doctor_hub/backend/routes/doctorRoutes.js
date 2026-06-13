const express = require('express');
const { 
    getAllDoctors, 
    getSingleDoctor,
    getDoctorsByDisease,
    getDoctorsByTreatmentType,
    searchDoctors,
    updateDoctorProfile,
    toggleAvailability
} = require('../controllers/doctorController');
const { protect, isDoctor } = require('../middleware/authMiddleware');
const router = express.Router();

// Public routes - specific routes MUST come before /:doctor_id
router.get('/search', searchDoctors);
router.get('/disease/:disease', getDoctorsByDisease);
router.get('/treatment/:type', getDoctorsByTreatmentType);
router.get('/', getAllDoctors);
router.get('/:doctor_id', getSingleDoctor);

// Protected routes (Doctor only)
router.put('/profile', protect, isDoctor, updateDoctorProfile);
router.put('/availability', protect, isDoctor, toggleAvailability);

module.exports = router;