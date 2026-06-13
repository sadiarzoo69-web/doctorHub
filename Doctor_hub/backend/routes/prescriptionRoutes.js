const express = require('express');
const {
    addPrescription,
    getPatientPrescriptions,
    getMyPrescriptions,
    getAppointmentPrescriptions,
    getSinglePrescription,
    preventDelete,
    preventUpdate
} = require('../controllers/prescriptionController');
const { protect, isDoctor } = require('../middleware/authMiddleware');
const { paymentValidations } = require('../middleware/validationMiddleware');
const router = express.Router();

// Doctor - Add prescription (only after appointment)
router.post('/', protect, isDoctor, addPrescription);

// Patient - Get my prescriptions (read-only)
router.get('/my-prescriptions', protect, getMyPrescriptions);

// Get prescriptions for specific appointment
router.get('/appointment/:appointment_id', protect, getAppointmentPrescriptions);

// Get single prescription
router.get('/:prescription_id', protect, getSinglePrescription);

// Get patient prescriptions
router.get('/patient/:patient_id', protect, getPatientPrescriptions);

// Prevent prescription deletion
router.delete('/:prescription_id', protect, preventDelete);

// Prevent prescription update
router.put('/:prescription_id', protect, preventUpdate);

module.exports = router;
