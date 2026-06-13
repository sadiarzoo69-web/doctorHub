const express = require('express');
const { 
    register, 
    login, 
    getCurrentUser,
    updateProfile,
    changePassword,
    logout
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authValidations } = require('../middleware/validationMiddleware');
const router = express.Router();

router.post('/register', authValidations.register, register);
router.post('/login', authValidations.login, login);
router.get('/me', protect, getCurrentUser);
router.put('/profile', protect, updateProfile);
router.post('/change-password', protect, changePassword);
router.post('/logout', protect, logout);

module.exports = router;