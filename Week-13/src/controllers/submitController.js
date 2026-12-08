const pool = require('../config/db');

async function submitProblem(req, res) {
  const userId = Number(req.body?.user_id);
  const problemId = Number(req.body?.problem_id);
  if (!Number.isInteger(userId) || userId <= 0 || !Number.isInteger(problemId) || problemId <= 0) {
    return res.status(400).json({ error: 'user_id and problem_id must be positive integers' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const problemResult = await client.query('SELECT course_id FROM problems WHERE id = $1', [problemId]);
    if (!problemResult.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Problem not found' });
    }
    const userResult = await client.query('SELECT id FROM users WHERE id = $1', [userId]);
    if (!userResult.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'User not found' });
    }

    const courseId = problemResult.rows[0].course_id;
    await client.query(
      'INSERT INTO submissions (user_id, problem_id) VALUES ($1, $2) ON CONFLICT (user_id, problem_id) DO NOTHING',
      [userId, problemId]
    );
    const counts = await client.query(
      `SELECT COUNT(p.id)::int AS total,
              COUNT(s.problem_id)::int AS completed
       FROM problems p
       LEFT JOIN submissions s ON s.problem_id = p.id AND s.user_id = $1
       WHERE p.course_id = $2`,
      [userId, courseId]
    );
    const { total, completed } = counts.rows[0];
    const percentage = total === 0 ? 0 : Number(((completed / total) * 100).toFixed(2));
    await client.query(
      `INSERT INTO progress (user_id, course_id, completion_percentage)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, course_id)
       DO UPDATE SET completion_percentage = EXCLUDED.completion_percentage`,
      [userId, courseId, percentage]
    );
    await client.query('COMMIT');
    return res.status(200).json({ message: 'Problem submitted', completion_percentage: percentage });
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ error: 'Unable to submit problem' });
  } finally {
    client.release();
  }
}

module.exports = { submitProblem };
