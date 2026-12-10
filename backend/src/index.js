const express = require('express');
const cors = require('cors');
const config = require('./config');
const db = require('./db/pool');

const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const documentRoutes = require('./routes/documents');

const app = express();

app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'healthy', database: 'connected', service: 'mediquery-backend' });
  } catch (err) {
    res.status(500).json({ status: 'unhealthy', database: err.message });
  }
});

// Mount Routes
app.use('/auth', authRoutes);
app.use('/patients', patientRoutes);
app.use('/documents', documentRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    console.log(`MediQuery Backend running on http://localhost:${config.port}`);
  });
}

module.exports = app;
