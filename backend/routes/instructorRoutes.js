const express = require('express');
const router = express.Router();
const instructorController = require('../controllers/instructorController');
const { verifyToken } = require('../middleware/authMiddleware');

// Protect all instructor routes with JWT and instructor-role check
router.use(verifyToken('instructor'));

// Stats and Exams CRUD Routes
router.get('/stats', instructorController.getStats);
router.get('/exams', instructorController.getExams);
router.post('/exams', instructorController.createExam);
router.put('/exams/:examId', instructorController.updateExam);
router.delete('/exams/:examId', instructorController.deleteExam);

// Auditing & Proctoring Monitoring Routes
router.get('/exams/:examId/attempts', instructorController.getExamAttempts);
router.get('/attempts/:attemptId/logs', instructorController.getAttemptLogs);
router.get('/attempts/:attemptId/details', instructorController.getAttemptDetails);

// Questions CRUD Routes
router.get('/exams/:examId/questions', instructorController.getQuestions);
router.post('/exams/:examId/questions', instructorController.addQuestion);
router.put('/questions/:questionId', instructorController.updateQuestion);
router.delete('/questions/:questionId', instructorController.deleteQuestion);

module.exports = router;
