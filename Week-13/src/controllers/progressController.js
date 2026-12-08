const pool = require('../config/db');

async function getProgress(req, res) {
  const userId = Number(req.query.user_id);
  if (!Number.isInteger(userId) || userId <= 0) return res.status(400).json({ error: 'A valid user_id is required' });
  try {
    const result = await pool.query(
      `SELECT c.title AS course, COALESCE(p.completion_percentage, 0)::numeric(5,2) AS completion_percentage
       FROM courses c
       LEFT JOIN progress p ON p.course_id = c.id AND p.user_id = $1
       ORDER BY c.id`,
      [userId]
    );
    return res.status(200).json(result.rows);
  } catch {
    return res.status(500).json({ error: 'Unable to fetch progress' });
  }
}

module.exports = { getProgress };
