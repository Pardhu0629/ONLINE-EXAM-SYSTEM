const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken } = require('../middleware/authMiddleware');

// Protect all student routes with JWT and student-role check
router.use(verifyToken('student'));

// Exams & Attempts Routes
router.get('/exams', studentController.getExams);
router.get('/exams/:examId', studentController.getExamDetails);
router.get('/attempts', studentController.getAttempts);
router.post('/attempts/start', studentController.startAttempt);

// Test Execution & Caching Routes
router.get('/attempts/:attemptId/questions', studentController.getAttemptQuestions);
router.get('/attempts/:attemptId/answers', studentController.getAttemptAnswers);
router.post('/attempts/:attemptId/answers', studentController.saveAnswer);

// Proctoring & Submission Routes
router.post('/attempts/:attemptId/logs', studentController.logActivity);
router.post('/attempts/:attemptId/submit', studentController.submitAttempt);
router.get('/attempts/:attemptId/result', studentController.getAttemptResult);

module.exports = router;
