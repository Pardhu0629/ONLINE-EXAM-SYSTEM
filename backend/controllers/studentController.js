const { pool } = require('../config/db');

// 1. Get All Available Exams in the System
exports.getExams = async (req, res, next) => {
  try {
    const [exams] = await pool.query(
      `SELECT e.id, e.title, e.description, e.duration_minutes, e.created_at, 
              COUNT(q.id) AS question_count, i.name AS instructor_name
       FROM exams e
       LEFT JOIN questions q ON e.id = q.exam_id
       JOIN instructors i ON e.instructor_id = i.id
       GROUP BY e.id
       ORDER BY e.created_at DESC`
    );

    res.status(200).json({ success: true, exams });
  } catch (error) {
    next(error);
  }
};

// 2. Get Single Exam Details (Instructions)
exports.getExamDetails = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const [exams] = await pool.query(
      `SELECT e.id, e.title, e.description, e.duration_minutes, 
              COUNT(q.id) AS question_count, i.name AS instructor_name
       FROM exams e
       LEFT JOIN questions q ON e.id = q.exam_id
       JOIN instructors i ON e.instructor_id = i.id
       WHERE e.id = ?
       GROUP BY e.id`,
      [examId]
    );

    if (exams.length === 0) {
      return res.status(404).json({ success: false, message: 'Exam not found.' });
    }

    res.status(200).json({ success: true, exam: exams[0] });
  } catch (error) {
    next(error);
  }
};

// 3. Get Student's Past Exam Attempts
exports.getAttempts = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const [attempts] = await pool.query(
      `SELECT a.id, a.score, a.started_at, a.completed_at, a.status, e.title AS exam_title, e.duration_minutes
       FROM attempts a
       JOIN exams e ON a.exam_id = e.id
       WHERE a.student_id = ?
       ORDER BY a.started_at DESC`,
      [studentId]
    );

    res.status(200).json({ success: true, attempts });
  } catch (error) {
    next(error);
  }
};

// 4. Start Exam Attempt
exports.startAttempt = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { examId } = req.body;

    if (!examId) {
      return res.status(400).json({ success: false, message: 'Exam ID is required.' });
    }

    // Check if there's already an active (IN_PROGRESS) attempt for this student and exam
    const [activeAttempts] = await pool.query(
      'SELECT id FROM attempts WHERE student_id = ? AND exam_id = ? AND status = "IN_PROGRESS"',
      [studentId, examId]
    );

    if (activeAttempts.length > 0) {
      return res.status(200).json({
        success: true,
        message: 'Resuming active attempt.',
        attemptId: activeAttempts[0].id
      });
    }

    // Otherwise, create a new attempt
    const [result] = await pool.query(
      'INSERT INTO attempts (student_id, exam_id, status) VALUES (?, ?, "IN_PROGRESS")',
      [studentId, examId]
    );

    res.status(201).json({
      success: true,
      message: 'Attempt started successfully.',
      attemptId: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

// 5. Get Active Attempt Questions (Strictly hides correct answers)
exports.getAttemptQuestions = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { attemptId } = req.params;

    const [attempts] = await pool.query(
      `SELECT a.started_at, e.id AS exam_id, e.title, e.duration_minutes 
       FROM attempts a 
       JOIN exams e ON a.exam_id = e.id 
       WHERE a.id = ? AND a.student_id = ? AND a.status = 'IN_PROGRESS'`,
      [attemptId, studentId]
    );

    if (attempts.length === 0) {
      return res.status(403).json({ success: false, message: 'No active attempt session found.' });
    }

    const attempt = attempts[0];

    const [questions] = await pool.query(
      `SELECT id, question_text, option_a, option_b, option_c, option_d 
       FROM questions 
       WHERE exam_id = ? 
       ORDER BY id ASC`,
      [attempt.exam_id]
    );

    res.status(200).json({
      success: true,
      examTitle: attempt.title,
      durationMinutes: attempt.duration_minutes,
      startedAt: attempt.started_at,
      questions
    });
  } catch (error) {
    next(error);
  }
};

// 6. Save Current Question Selection (ON DUPLICATE KEY UPDATE)
exports.saveAnswer = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { attemptId } = req.params;
    const { questionId, selectedOption } = req.body;

    if (!questionId) {
      return res.status(400).json({ success: false, message: 'Question ID is required.' });
    }

    const [attempts] = await pool.query(
      'SELECT id FROM attempts WHERE id = ? AND student_id = ? AND status = \'IN_PROGRESS\'',
      [attemptId, studentId]
    );

    if (attempts.length === 0) {
      return res.status(403).json({ success: false, message: 'Access denied: Active attempt session not found.' });
    }

    const option = selectedOption && ['A', 'B', 'C', 'D'].includes(selectedOption) ? selectedOption : null;

    await pool.query(
      `INSERT INTO answers (attempt_id, question_id, selected_option) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE selected_option = ?`,
      [attemptId, questionId, option, option]
    );

    res.status(200).json({ success: true, message: 'Answer saved successfully.' });
  } catch (error) {
    next(error);
  }
};

// 7. Get Saved Answers for Attempt
exports.getAttemptAnswers = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { attemptId } = req.params;

    const [attempts] = await pool.query(
      'SELECT id FROM attempts WHERE id = ? AND student_id = ?',
      [attemptId, studentId]
    );

    if (attempts.length === 0) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const [answers] = await pool.query(
      'SELECT question_id, selected_option FROM answers WHERE attempt_id = ?',
      [attemptId]
    );

    const answersMap = answers.reduce((acc, row) => {
      acc[row.question_id] = row.selected_option;
      return acc;
    }, {});

    res.status(200).json({ success: true, answers: answersMap });
  } catch (error) {
    next(error);
  }
};

// 8. Log suspicious activity (Tab-switching, blur, focus)
exports.logActivity = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { attemptId } = req.params;
    const { activityType } = req.body;

    if (!activityType || !['TAB_SWITCH', 'WINDOW_BLUR', 'WINDOW_FOCUS'].includes(activityType)) {
      return res.status(400).json({ success: false, message: 'Valid activity type is required.' });
    }

    // Verify active attempt ownership
    const [attempts] = await pool.query(
      'SELECT id FROM attempts WHERE id = ? AND student_id = ? AND status = \'IN_PROGRESS\'',
      [attemptId, studentId]
    );

    if (attempts.length === 0) {
      return res.status(403).json({ success: false, message: 'Access denied: Active attempt session not found.' });
    }

    // Record activity in database
    await pool.query(
      'INSERT INTO activity_logs (attempt_id, activity_type) VALUES (?, ?)',
      [attemptId, activityType]
    );

    res.status(201).json({ success: true, message: 'Suspicious activity recorded successfully.' });
  } catch (error) {
    next(error);
  }
};

// 9. Submit/Finalize exam attempt and calculate score
exports.submitAttempt = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { attemptId } = req.params;

    // Verify active attempt ownership
    const [attempts] = await pool.query(
      'SELECT id, exam_id FROM attempts WHERE id = ? AND student_id = ? AND status = \'IN_PROGRESS\'',
      [attemptId, studentId]
    );

    if (attempts.length === 0) {
      return res.status(403).json({ success: false, message: 'Attempt already finalized or access denied.' });
    }

    const { exam_id } = attempts[0];

    // Fetch questions with correct answers
    const [questions] = await pool.query(
      'SELECT id, correct_option FROM questions WHERE exam_id = ?',
      [exam_id]
    );

    // Fetch student's selections
    const [answers] = await pool.query(
      'SELECT question_id, selected_option FROM answers WHERE attempt_id = ?',
      [attemptId]
    );

    // Create a lookup map for student selections
    const selectionsMap = answers.reduce((acc, row) => {
      acc[row.question_id] = row.selected_option;
      return acc;
    }, {});

    // Calculate score
    let correctCount = 0;
    const totalQuestions = questions.length;

    if (totalQuestions > 0) {
      questions.forEach((q) => {
        const studentSelection = selectionsMap[q.id];
        // Selected option matches correct option (case insensitive match)
        if (studentSelection && studentSelection.toUpperCase() === q.correct_option.toUpperCase()) {
          correctCount++;
        }
      });
    }

    const finalScore = totalQuestions > 0 ? ((correctCount / totalQuestions) * 100).toFixed(2) : 0.00;

    // Mark attempt completed and store final score
    await pool.query(
      'UPDATE attempts SET score = ?, completed_at = CURRENT_TIMESTAMP, status = \'COMPLETED\' WHERE id = ?',
      [finalScore, attemptId]
    );

    res.status(200).json({
      success: true,
      message: 'Exam submitted and graded successfully.',
      score: finalScore
    });
  } catch (error) {
    next(error);
  }
};

// 10. Get attempt result summary (Score & Answer key breakdown)
exports.getAttemptResult = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const { attemptId } = req.params;

    const [attempts] = await pool.query(
      `SELECT a.score, a.started_at, a.completed_at, a.status, e.title, e.duration_minutes, e.id AS exam_id
       FROM attempts a
       JOIN exams e ON a.exam_id = e.id
       WHERE a.id = ? AND a.student_id = ? AND a.status = 'COMPLETED'`,
      [attemptId, studentId]
    );

    if (attempts.length === 0) {
      return res.status(403).json({ success: false, message: 'Result details not available or access denied.' });
    }

    const attempt = attempts[0];

    const [questions] = await pool.query(
      `SELECT q.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option,
              ans.selected_option
       FROM questions q
       LEFT JOIN answers ans ON q.id = ans.question_id AND ans.attempt_id = ?
       WHERE q.exam_id = ?
       ORDER BY q.id ASC`,
      [attemptId, attempt.exam_id]
    );

    res.status(200).json({
      success: true,
      attempt,
      questions
    });
  } catch (error) {
    next(error);
  }
};



