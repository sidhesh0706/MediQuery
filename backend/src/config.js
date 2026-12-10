require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_mediquery_college_proj_2026',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://mediquery:mediquery_pass@localhost:5432/mediquery_db',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  uploadDir: process.env.UPLOAD_DIR || './data/uploads'
};
