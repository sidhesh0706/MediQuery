const express = require('express');
const fs = require('fs');
const db = require('../db/pool');
const { authenticate } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

const router = express.Router();
router.use(authenticate);

// GET /documents/:id - Get metadata or download document file
router.get('/:id', async (req, res) => {
  const docId = req.params.id;
  try {
    const result = await db.query('SELECT * FROM documents WHERE id = $1', [docId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const doc = result.rows[0];
    await logAudit({
      userId: req.user.id,
      action: 'VIEW_DOCUMENT',
      patientId: doc.patient_id,
      queryText: `Accessed document ${doc.filename} (ID: ${doc.id})`
    });

    if (req.query.download === 'true') {
      if (!fs.existsSync(doc.storage_path)) {
        return res.status(404).json({ error: 'File on disk not found' });
      }
      return res.download(doc.storage_path, doc.filename);
    }

    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
