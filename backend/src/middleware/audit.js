const db = require('../db/pool');

async function logAudit({ userId, action, patientId = null, queryText = null }) {
  try {
    await db.query(
      `INSERT INTO audit_log (user_id, action, patient_id, query_text)
       VALUES ($1, $2, $3, $4)`,
      [userId || null, action, patientId || null, queryText || null]
    );
  } catch (err) {
    console.error('Failed to record audit log entry:', err.message);
  }
}

module.exports = { logAudit };
