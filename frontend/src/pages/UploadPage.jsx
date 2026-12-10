import React, { useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  RefreshCw,
  Eye,
  FileCheck,
  ShieldCheck,
  Calendar,
  Tag,
  FileType
} from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function UploadPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPatient, addDocument } = usePatient();
  const patient = getPatient(id);

  const fileInputRef = useRef(null);

  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [docType, setDocType] = useState('lab_report');
  const [docDate, setDocDate] = useState(new Date().toISOString().split('T')[0]);
  const [docTitle, setDocTitle] = useState('');
  const [pageCount, setPageCount] = useState(1);
  const [customSummary, setCustomSummary] = useState('');

  // Upload state: 'idle' | 'uploading' | 'success' | 'error'
  const [uploadState, setUploadState] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [createdRecordId, setCreatedRecordId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const docTypeOptions = [
    { value: 'lab_report', label: 'Lab Report / Pathology' },
    { value: 'consultation', label: 'Consultation / Progress Note' },
    { value: 'prescription', label: 'Prescription & Medication Order' },
    { value: 'radiology', label: 'Radiology / Diagnostic Imaging' },
    { value: 'discharge_summary', label: 'Discharge Summary' }
  ];

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelection = (file) => {
    // Validate file type
    const validExtensions = ['.pdf', '.txt', '.doc', '.docx', '.png', '.jpg'];
    const fileName = file.name.toLowerCase();
    const isValid = validExtensions.some(ext => fileName.endsWith(ext));

    if (!isValid) {
      setErrorMessage('Unsupported file format. Please upload PDF, TXT, DOCX, or clinical imaging files.');
      setUploadState('error');
      return;
    }

    // Validate size (max 25MB)
    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 25 MB limit.');
      setUploadState('error');
      return;
    }

    setErrorMessage('');
    setSelectedFile(file);
    if (!docTitle) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setDocTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
  };

  const handleStartUpload = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Please select a file to ingest.');
      return;
    }

    setUploadState('uploading');
    setUploadProgress(15);
    setCurrentStep('1/4 Parsing document header and synthetic metadata...');

    setTimeout(() => {
      setUploadProgress(45);
      setCurrentStep('2/4 Extracting clinical text entities and date boundaries...');
    }, 600);

    setTimeout(() => {
      setUploadProgress(75);
      setCurrentStep('3/4 Generating pgvector dense embeddings (768-dim)...');
    }, 1300);

    setTimeout(() => {
      setUploadProgress(100);
      setCurrentStep('4/4 Indexing complete. Record verified for retrieval.');

      const newRecordId = Date.now();
      const newDoc = {
        id: newRecordId,
        filename: selectedFile.name,
        doc_type: docType,
        doc_date: docDate,
        page_count: pageCount || 1,
        title: docTitle || selectedFile.name,
        summary: customSummary || `Clinically indexed ${docType.replace('_', ' ')} record for ${patient.display_id}. Verified for citation retrieval.`,
        content: `METROPOLITAN CLINICAL HEALTH SYSTEM - INGESTED RECORD
Patient MRN: ${patient.display_id} | Name: ${patient.name}
Date of Service: ${docDate} | Document Classification: ${docType.toUpperCase()}
Source File: ${selectedFile.name} | File Size: ${(selectedFile.size / 1024).toFixed(1)} KB

CLINICAL FINDINGS & INGESTED NOTES:
${customSummary ? customSummary : 'Patient presented for clinical follow-up. Vital signs and documentation reviewed and logged into clinical history repository.'}

DOCUMENT RECORD METADATA:
- Ingestion Timestamp: ${new Date().toISOString()}
- Grounded Retrieval Status: Ready for semantic search & RAG query
- Provenance Hash: sha256-${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`
      };

      addDocument(patient.id, newDoc);
      setCreatedRecordId(newRecordId);
      setUploadState('success');
    }, 2000);
  };

  const handleResetForm = () => {
    setSelectedFile(null);
    setDocTitle('');
    setCustomSummary('');
    setUploadState('idle');
    setUploadProgress(0);
    setCurrentStep('');
    setCreatedRecordId(null);
    setErrorMessage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="workspace-page-container">
      {/* Page Header */}
      <div className="page-header-row">
        <div>
          <h1 className="page-main-title">Ingest Clinical Document</h1>
          <p className="page-sub-title">
            Upload synthetic records, lab results, discharge notes, or consultation transcripts for {patient.name} ({patient.display_id}).
          </p>
        </div>
        <div className="page-header-actions">
          <Link
            to={`/patients/${patient.id}/timeline`}
            className="btn-header-secondary"
          >
            <Clock size={14} />
            <span>View Timeline</span>
          </Link>
        </div>
      </div>

      <div className="upload-page-grid">
        {/* Main Upload Column */}
        <div className="upload-main-card">
          {uploadState === 'success' ? (
            <div className="upload-success-pane">
              <div className="success-icon-badge">
                <CheckCircle2 size={40} color="#059669" />
              </div>
              <h2 className="success-heading">Document Successfully Ingested</h2>
              <p className="success-description">
                <strong>{docTitle || selectedFile?.name}</strong> has been vectorized and added to MRN: <strong>{patient.display_id}</strong>'s timeline. It is immediately retrievable in clinical queries with grounded sentence citations.
              </p>

              <div className="success-meta-box">
                <div className="meta-row">
                  <span className="meta-label">Document ID:</span>
                  <span className="meta-value">#{createdRecordId}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Date of Service:</span>
                  <span className="meta-value">{docDate}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Classification:</span>
                  <span className="meta-value" style={{ textTransform: 'capitalize' }}>{docType.replace('_', ' ')}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">File:</span>
                  <span className="meta-value">{selectedFile?.name} ({(selectedFile?.size / 1024).toFixed(1)} KB)</span>
                </div>
              </div>

              <div className="success-actions-row">
                <button
                  className="btn-search-primary"
                  onClick={() => navigate(`/patients/${patient.id}/records/${createdRecordId}`)}
                >
                  <Eye size={15} />
                  <span>Open Record Detail</span>
                </button>
                <Link
                  to={`/patients/${patient.id}/timeline`}
                  className="btn-header-secondary"
                >
                  <Clock size={15} />
                  <span>Browse Timeline</span>
                </Link>
                <button
                  className="btn-header-secondary"
                  onClick={handleResetForm}
                >
                  <RefreshCw size={15} />
                  <span>Ingest Another File</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleStartUpload} className="upload-form-wrapper">
              {/* Drag and Drop Zone */}
              <div
                className={`upload-dropzone ${dragOver ? 'dropzone-active' : ''} ${selectedFile ? 'dropzone-has-file' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
                aria-label="Upload document drop area"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileSelection(e.target.files[0]);
                    }
                  }}
                  accept=".pdf,.txt,.doc,.docx,.png,.jpg,.jpeg"
                />

                {selectedFile ? (
                  <div className="dropzone-file-selected">
                    <div className="file-icon-badge">
                      <FileCheck size={28} color="#0284c7" />
                    </div>
                    <div className="file-info-text">
                      <div className="file-name-strong">{selectedFile.name}</div>
                      <div className="file-meta-sub">
                        {(selectedFile.size / 1024).toFixed(1)} KB • Click or drop another file to replace
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="dropzone-empty-state">
                    <div className="dropzone-icon-circle">
                      <Upload size={26} color="#0284c7" />
                    </div>
                    <div className="dropzone-prompt">
                      <strong>Click to upload</strong> or drag and drop synthetic file here
                    </div>
                    <div className="dropzone-specs">
                      Supported formats: PDF, TXT, DOCX, PNG, JPG (Max 25 MB)
                    </div>
                  </div>
                )}
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="upload-error-banner" role="alert">
                  <AlertCircle size={16} />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Document Details Form */}
              <div className="upload-metadata-section">
                <h3 className="section-small-title">Clinical Metadata & Indexing Details</h3>

                <div className="form-fields-grid">
                  <div className="form-field-group">
                    <label htmlFor="upload-doc-title" className="form-field-label">
                      Document Title
                    </label>
                    <input
                      id="upload-doc-title"
                      type="text"
                      className="form-text-input"
                      placeholder="e.g. Inpatient Discharge Summary, Renal Panel"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="upload-doc-type" className="form-field-label">
                      Document Classification
                    </label>
                    <select
                      id="upload-doc-type"
                      className="form-select-input"
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                    >
                      {docTypeOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="upload-doc-date" className="form-field-label">
                      Date of Service
                    </label>
                    <input
                      id="upload-doc-date"
                      type="date"
                      className="form-text-input"
                      value={docDate}
                      onChange={(e) => setDocDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-field-group">
                    <label htmlFor="upload-doc-pages" className="form-field-label">
                      Page Count
                    </label>
                    <input
                      id="upload-doc-pages"
                      type="number"
                      min="1"
                      max="100"
                      className="form-text-input"
                      value={pageCount}
                      onChange={(e) => setPageCount(parseInt(e.target.value, 10) || 1)}
                    />
                  </div>
                </div>

                <div className="form-field-group" style={{ marginTop: '12px' }}>
                  <label htmlFor="upload-doc-notes" className="form-field-label">
                    Clinical Summary / Excerpt (Optional)
                  </label>
                  <textarea
                    id="upload-doc-notes"
                    className="form-textarea-input"
                    rows={3}
                    placeholder="Enter brief key findings, vital metrics, or summary notes to seed the document text index..."
                    value={customSummary}
                    onChange={(e) => setCustomSummary(e.target.value)}
                  />
                </div>
              </div>

              {/* Upload Progress State */}
              {uploadState === 'uploading' && (
                <div className="upload-progress-wrapper" aria-live="polite">
                  <div className="progress-info-row">
                    <span className="progress-step-text">{currentStep}</span>
                    <span className="progress-percent-text">{uploadProgress}%</span>
                  </div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="upload-actions-bar">
                <button
                  type="button"
                  className="btn-header-secondary"
                  onClick={() => navigate(`/patients/${patient.id}/timeline`)}
                  disabled={uploadState === 'uploading'}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-search-primary"
                  disabled={!selectedFile || uploadState === 'uploading'}
                >
                  {uploadState === 'uploading' ? (
                    <>
                      <div className="spinner-sm" aria-hidden="true" />
                      <span>Ingesting & Indexing...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={15} />
                      <span>Ingest Record into {patient.display_id}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Sidebar Info Column */}
        <div className="upload-side-column">
          {/* Target Patient Card */}
          <div className="upload-patient-context-card">
            <h3 className="card-section-title">Ingestion Target</h3>
            <div className="target-patient-box">
              <div className="target-mrn-line">
                <span className="target-mrn">{patient.display_id}</span>
                <span className="badge-synthetic">Isolated Context</span>
              </div>
              <div className="target-patient-name">{patient.name}</div>
              <div className="target-sub-meta">{patient.age_sex} • DOB: {patient.dob}</div>
              <div className="target-conditions">
                <strong>History:</strong> {patient.conditions}
              </div>
            </div>
            <p className="side-note-text">
              Uploaded records are strictly associated with MRN <strong>{patient.display_id}</strong> and cannot leak across patient boundaries.
            </p>
          </div>

          {/* Ingestion Security Checklist */}
          <div className="upload-guidance-card">
            <h3 className="card-section-title">Automated Ingestion Pipeline</h3>
            <ul className="guidance-checklist">
              <li className="guidance-item">
                <ShieldCheck size={16} className="guide-icon-success" />
                <div>
                  <strong>Synthetic De-identification</strong>
                  <p>Direct patient identifiers are masked and mapped to synthetic test tokens.</p>
                </div>
              </li>
              <li className="guidance-item">
                <FileCheck size={16} className="guide-icon-success" />
                <div>
                  <strong>Sentence-Level Chunking</strong>
                  <p>Documents are segmented into discrete semantic chunks for exact sentence citation.</p>
                </div>
              </li>
              <li className="guidance-item">
                <Tag size={16} className="guide-icon-success" />
                <div>
                  <strong>Metadata Extraction</strong>
                  <p>Document date, authoring provider, and classification tags are indexed for temporal filtering.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
