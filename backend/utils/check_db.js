const { pool } = require('../config/db');

async function main() {
  try {
    const [instructors] = await pool.query('SELECT id, name, email FROM instructors');
    console.log('--- Instructors ---');
    console.log(instructors);

    const [exams] = await pool.query('SELECT id, title, duration_minutes FROM exams');
    console.log('--- Exams ---');
    console.log(exams);
  } catch (err) {
    console.error('Error querying database:', err);
  } finally {
    process.exit(0);
  }
}

main();
