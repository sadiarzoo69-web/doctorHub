const express = require('express');
const {
    bookAppointment,
    getMyAppointments,
    getDoctorAppointments,
    getSingleAppointment,
    cancelAppointment,
    updateAppointmentStatus
} = require('../controllers/appointmentController');
const { protect, isPatient, isDoctor } = require('../middleware/authMiddleware');
const { appointmentValidations } = require('../middleware/validationMiddleware');
const router = express.Router();

// Patient - Book appointment
router.post('/', protect, isPatient, appointmentValidations.book, bookAppointment);

// Patient - Get my appointments
router.get('/my-appointments', protect, isPatient, getMyAppointments);

// Doctor - Get doctor's appointments
router.get('/doctor-appointments', protect, isDoctor, getDoctorAppointments);

// Get single appointment
router.get('/:appointment_id', protect, getSingleAppointment);

// Cancel appointment
router.delete('/:appointment_id', protect, cancelAppointment);

// Doctor - Update appointment status (e.g. mark completed)
router.put('/:appointment_id', protect, isDoctor, updateAppointmentStatus);

module.exports = router;