const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const db = require('../db/pool');
const config = require('../config');
const { authenticate } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');
const { generateQueryReportPDF } = require('../services/pdfExport');

const router = express.Router();

if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${req.params.id}_${uniqueSuffix}_${file.originalname}`);
  }
});
const upload = multer({ storage });

router.use(authenticate);

// GET /patients - List all patients
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM patients ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /patients - Create patient
router.post('/', async (req, res) => {
  const { display_id } = req.body;
  if (!display_id) {
    return res.status(400).json({ error: 'display_id is required' });
  }

  try {
    const result = await db.query(
      'INSERT INTO patients (display_id, created_by) VALUES ($1, $2) RETURNING *',
      [display_id, req.user.id]
    );
    await logAudit({
      userId: req.user.id,
      action: 'CREATE_PATIENT',
      patientId: result.rows[0].id
    });
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /patients/:id/documents - List documents for patient
router.get('/:id/documents', async (req, res) => {
  const patientId = req.params.id;
  try {
    const result = await db.query(
      'SELECT id, patient_id, filename, doc_type, doc_date, page_count, uploaded_at FROM documents WHERE patient_id = $1 ORDER BY doc_date DESC, uploaded_at DESC',
      [patientId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /patients/:id/documents - Upload document
router.post('/:id/documents', upload.single('file'), async (req, res) => {
  const patientId = req.params.id;
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const { doc_type, doc_date } = req.body;
  const filePath = path.resolve(req.file.path);

  try {
    const docResult = await db.query(
      `INSERT INTO documents (patient_id, filename, doc_type, doc_date, storage_path)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [patientId, req.file.originalname, doc_type || 'other', doc_date || null, filePath]
    );
    const document = docResult.rows[0];

    // Trigger AI service ingestion
    try {
      await axios.post(`${config.aiServiceUrl}/ingest`, {
        document_id: document.id,
        patient_id: parseInt(patientId, 10),
        path: filePath
      });
    } catch (aiErr) {
      console.warn('AI Ingest notice (will queue or retry if offline):', aiErr.message);
    }

    await logAudit({
      userId: req.user.id,
      action: 'UPLOAD_DOCUMENT',
      patientId: parseInt(patientId, 10),
      queryText: `Uploaded ${req.file.originalname}`
    });

    res.status(201).json(document);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /patients/:id/timeline - Chronological events
router.get('/:id/timeline', async (req, res) => {
  const patientId = req.params.id;
  const { from, to } = req.query;

  let sql = `
    SELECT id, patient_id, filename, doc_type, doc_date, page_count, uploaded_at
    FROM documents
    WHERE patient_id = $1
  `;
  const params = [patientId];

  if (from) {
    params.push(from);
    sql += ` AND doc_date >= $${params.length}`;
  }
  if (to) {
    params.push(to);
    sql += ` AND doc_date <= $${params.length}`;
  }

  sql += ' ORDER BY doc_date ASC NULLS LAST, uploaded_at ASC';

  try {
    const result = await db.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /patients/:id/query - Query patient clinical history
router.post('/:id/query', async (req, res) => {
  const patientId = parseInt(req.params.id, 10);
  const { question, from, to } = req.body;

  if (!question || !question.trim()) {
    return res.status(400).json({ error: 'Question is required' });
  }

  try {
    await logAudit({
      userId: req.user.id,
      action: 'QUERY_RECORDS',
      patientId,
      queryText: question.trim()
    });

    const aiResponse = await axios.post(`${config.aiServiceUrl}/query`, {
      patient_id: patientId,
      question: question.trim(),
      from_date: from || null,
      to_date: to || null
    });

    res.json(aiResponse.data);
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json(err.response.data);
    }
    res.status(502).json({ error: 'AI Service currently unavailable', details: err.message });
  }
});

// POST /patients/:id/export - Export query result as PDF
router.post('/:id/export', async (req, res) => {
  const patientId = req.params.id;
  const { question, answer, citations, excerpts } = req.body;

  try {
    const patientRes = await db.query('SELECT display_id FROM patients WHERE id = $1', [patientId]);
    const displayId = patientRes.rows[0]?.display_id || `ID-${patientId}`;

    await logAudit({
      userId: req.user.id,
      action: 'EXPORT_QUERY_PDF',
      patientId: parseInt(patientId, 10),
      queryText: question
    });

    generateQueryReportPDF({
      patientDisplayId: displayId,
      queryText: question,
      answer,
      citations: citations || [],
      excerpts: excerpts || [],
      userName: req.user.name
    }, res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
