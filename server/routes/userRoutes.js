const express = require('express');
const authController = require('../controllers/authController');
const {protect} = require('../middlewares/authMiddleware')
const { validateRegistration } = require('../middlewares/validator');
const userController = require('../controllers/userController')

const router = express.Router();

// Public Routes
router.post('/signup', validateRegistration, authController.signup);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refresh);
router.post('/forgotPassword', authController.forgotPassword)
router.patch('/resetPassword/:token', authController.resetPassword)

//new route for testing tis new fetr
router.patch('/resetPassword', authController.resetPassword);


// Protected Routes (User must be logged in)
router.patch('/updateMe', protect, userController.updateMe);
router.delete('/deleteMe', protect, userController.deleteMe);
router.get('/me', protect, userController.getMe);
router.post('/logout', protect, authController.logout);
router.patch('/updateMyPassword', protect, authController.updatePassword)

module.exports = router;