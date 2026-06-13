const express = require('express');
const {
    addMedicalHistory,
    getPatientHistory,
    getMyHistory,
    getHistoryRecord,
    getDoctorPatientHistory,
    getAllHistory
} = require('../controllers/historyController');
const { protect, isDoctor, isAdmin } = require('../middleware/authMiddleware');
const { historyValidations } = require('../middleware/validationMiddleware');
const router = express.Router();

// Doctor - Add medical history for patient
router.post('/', protect, isDoctor, historyValidations.add, addMedicalHistory);

// Patient - Get my medical history (read-only)
router.get('/my-history', protect, getMyHistory);

// Get single history record
router.get('/:history_id', protect, getHistoryRecord);

// Get patient's medical history (by patient_id)
router.get('/patient/:patient_id', protect, getPatientHistory);

// Doctor - Get all my patient's history
router.get('/doctor/:doctor_id', protect, isDoctor, getDoctorPatientHistory);

// Admin - Get all medical history
router.get('/admin/all', protect, isAdmin, getAllHistory);

module.exports = router;
