const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Student Auth Routes
router.post('/student/register', authController.studentRegister);
router.post('/student/login', authController.studentLogin);

// Instructor Auth Routes
router.post('/instructor/register', authController.instructorRegister);
router.post('/instructor/login', authController.instructorLogin);

module.exports = router;
