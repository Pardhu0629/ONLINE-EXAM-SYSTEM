const { pool } = require('../config/db');

// 1. Get Stats (Total Exams, Total Attempts, Total Students)
exports.getStats = async (req, res, next) => {
  try {
    const instructorId = req.user.id;

    // Get count of exams created by instructor
    const [examsCount] = await pool.query(
      'SELECT COUNT(*) AS totalExams FROM exams WHERE instructor_id = ?',
      [instructorId]
    );

    // Get total attempts for exams created by instructor
    const [attemptsCount] = await pool.query(
      `SELECT COUNT(a.id) AS totalAttempts 
       FROM attempts a 
       JOIN exams e ON a.exam_id = e.id 
       WHERE e.instructor_id = ?`,
      [instructorId]
    );

    // Get unique students count who took this instructor's exams
    const [studentsCount] = await pool.query(
      `SELECT COUNT(DISTINCT a.student_id) AS totalStudents 
       FROM attempts a 
       JOIN exams e ON a.exam_id = e.id 
       WHERE e.instructor_id = ?`,
      [instructorId]
    );

    res.status(200).json({
      success: true,
      stats: {
        totalExams: examsCount[0].totalExams || 0,
        totalAttempts: attemptsCount[0].totalAttempts || 0,
        totalStudents: studentsCount[0].totalStudents || 0
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get All Exams for current Instructor
exports.getExams = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const [exams] = await pool.query(
      `SELECT e.*, COUNT(q.id) AS question_count 
       FROM exams e 
       LEFT JOIN questions q ON e.id = q.exam_id 
       WHERE e.instructor_id = ?
       GROUP BY e.id 
       ORDER BY e.created_at DESC`,
      [instructorId]
    );

    res.status(200).json({ success: true, exams });
  } catch (error) {
    next(error);
  }
};

// 3. Create Exam
exports.createExam = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { title, description, duration_minutes } = req.body;

    if (!title || !duration_minutes) {
      return res.status(400).json({ success: false, message: 'Title and duration are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO exams (instructor_id, title, description, duration_minutes) VALUES (?, ?, ?, ?)',
      [instructorId, title, description, duration_minutes]
    );

    res.status(201).json({
      success: true,
      message: 'Exam created successfully.',
      examId: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

// 4. Update Exam
exports.updateExam = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { examId } = req.params;
    const { title, description, duration_minutes } = req.body;

    if (!title || !duration_minutes) {
      return res.status(400).json({ success: false, message: 'Title and duration are required.' });
    }

    const [result] = await pool.query(
      'UPDATE exams SET title = ?, description = ?, duration_minutes = ? WHERE id = ? AND instructor_id = ?',
      [title, description, duration_minutes, examId, instructorId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Exam not found or unauthorized.' });
    }

    res.status(200).json({ success: true, message: 'Exam updated successfully.' });
  } catch (error) {
    next(error);
  }
};

// 5. Delete Exam
exports.deleteExam = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { examId } = req.params;

    const [result] = await pool.query(
      'DELETE FROM exams WHERE id = ? AND instructor_id = ?',
      [examId, instructorId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Exam not found or unauthorized.' });
    }

    res.status(200).json({ success: true, message: 'Exam deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// 6. Get All Student Attempts for an Exam (Including proctoring counts)
exports.getExamAttempts = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { examId } = req.params;

    const [attempts] = await pool.query(
      `SELECT a.id, a.score, a.started_at, a.completed_at, a.status, 
              s.name AS student_name, s.email AS student_email,
              COUNT(al.id) AS violation_count
       FROM attempts a
       JOIN students s ON a.student_id = s.id
       JOIN exams e ON a.exam_id = e.id
       LEFT JOIN activity_logs al ON a.id = al.attempt_id
       WHERE a.exam_id = ? AND e.instructor_id = ?
       GROUP BY a.id
       ORDER BY a.started_at DESC`,
      [examId, instructorId]
    );

    res.status(200).json({ success: true, attempts });
  } catch (error) {
    next(error);
  }
};

// 7. Get Suspicious Activity Logs for an Attempt
exports.getAttemptLogs = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { attemptId } = req.params;

    const [logs] = await pool.query(
      `SELECT al.activity_type, al.timestamp
       FROM activity_logs al
       JOIN attempts a ON al.attempt_id = a.id
       JOIN exams e ON a.exam_id = e.id
       WHERE al.attempt_id = ? AND e.instructor_id = ?
       ORDER BY al.timestamp DESC`,
      [attemptId, instructorId]
    );

    res.status(200).json({ success: true, logs });
  } catch (error) {
    next(error);
  }
};

// 8. Get Detailed Questions & Answers comparison for audit
exports.getAttemptDetails = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { attemptId } = req.params;

    const [attempts] = await pool.query(
      `SELECT a.id, a.score, a.started_at, a.completed_at, a.status, 
              s.name AS student_name, s.email AS student_email,
              e.title AS exam_title, e.id AS exam_id
       FROM attempts a
       JOIN students s ON a.student_id = s.id
       JOIN exams e ON a.exam_id = e.id
       WHERE a.id = ? AND e.instructor_id = ?`,
      [attemptId, instructorId]
    );

    if (attempts.length === 0) {
      return res.status(404).json({ success: false, message: 'Attempt not found or unauthorized.' });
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

// 9. Get all questions of an exam (Includes correct answers)
exports.getQuestions = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { examId } = req.params;

    // Verify exam ownership
    const [exams] = await pool.query('SELECT id FROM exams WHERE id = ? AND instructor_id = ?', [examId, instructorId]);
    if (exams.length === 0) {
      return res.status(403).json({ success: false, message: 'Exam not found or unauthorized.' });
    }

    const [questions] = await pool.query(
      'SELECT * FROM questions WHERE exam_id = ? ORDER BY id ASC',
      [examId]
    );

    res.status(200).json({ success: true, questions });
  } catch (error) {
    next(error);
  }
};

// 10. Add Question to an exam
exports.addQuestion = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { examId } = req.params;
    const { question_text, option_a, option_b, option_c, option_d, correct_option } = req.body;

    if (!question_text || !option_a || !option_b || !option_c || !option_d || !correct_option) {
      return res.status(400).json({ success: false, message: 'All question fields are required.' });
    }

    // Verify exam ownership
    const [exams] = await pool.query('SELECT id FROM exams WHERE id = ? AND instructor_id = ?', [examId, instructorId]);
    if (exams.length === 0) {
      return res.status(403).json({ success: false, message: 'Exam not found or unauthorized.' });
    }

    const [result] = await pool.query(
      `INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_option) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [examId, question_text, option_a, option_b, option_c, option_d, correct_option.toUpperCase()]
    );

    res.status(201).json({
      success: true,
      message: 'Question added successfully.',
      questionId: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

// 11. Update a Question
exports.updateQuestion = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { questionId } = req.params;
    const { question_text, option_a, option_b, option_c, option_d, correct_option } = req.body;

    if (!question_text || !option_a || !option_b || !option_c || !option_d || !correct_option) {
      return res.status(400).json({ success: false, message: 'All question fields are required.' });
    }

    // Update only if question's exam belongs to this instructor
    const [result] = await pool.query(
      `UPDATE questions 
       SET question_text = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_option = ? 
       WHERE id = ? AND exam_id IN (SELECT id FROM exams WHERE instructor_id = ?)` ,
      [question_text, option_a, option_b, option_c, option_d, correct_option.toUpperCase(), questionId, instructorId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Question not found or unauthorized.' });
    }

    res.status(200).json({ success: true, message: 'Question updated successfully.' });
  } catch (error) {
    next(error);
  }
};

// 12. Delete a Question
exports.deleteQuestion = async (req, res, next) => {
  try {
    const instructorId = req.user.id;
    const { questionId } = req.params;

    // Delete only if question's exam belongs to this instructor
    const [result] = await pool.query(
      'DELETE FROM questions WHERE id = ? AND exam_id IN (SELECT id FROM exams WHERE instructor_id = ?)',
      [questionId, instructorId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Question not found or unauthorized.' });
    }

    res.status(200).json({ success: true, message: 'Question deleted successfully.' });
  } catch (error) {
    next(error);
  }
};


