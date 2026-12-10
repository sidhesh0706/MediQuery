import React from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Copy, Check } from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function RecordDetailPage() {
  const { id, recordId } = useParams();
  const { patients, getRecord } = usePatient();
  const navigate = useNavigate();
  const [copied, setCopied] = React.useState(false);

  const patient = patients.find(item => String(item.id) === id);
  if (!patient) return <div className="pdf-page-container"><Link to="/patients">Return to patients</Link></div>;
  const record = getRecord(patient.id, recordId);

  if (!record) {
    return (
      <div className="pdf-page-container">
        <button className="pdf-btn-back" onClick={() => navigate(`/patients/${patient.id}/timeline`)}>
          <ArrowLeft size={14} />
          <span>Back to Timeline</span>
        </button>
        <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
          Record not found in active patient archive.
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(record.content || record.summary || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getDocTypeBadge = (docType) => {
    switch (docType) {
      case 'lab_report': return <span className="pdf-type-badge pdf-badge-lab">Lab report</span>;
      case 'consultation': return <span className="pdf-type-badge pdf-badge-consult">Consultation</span>;
      case 'radiology': return <span className="pdf-type-badge pdf-badge-rad">Radiology</span>;
      case 'discharge_summary': return <span className="pdf-type-badge pdf-badge-discharge">Discharge</span>;
      default: return <span className="pdf-type-badge pdf-badge-other">{docType}</span>;
    }
  };

  return (
    <div className="pdf-page-container">
      {/* Top Back Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <button
          className="pdf-btn-back"
          onClick={() => navigate(`/patients/${patient.id}/timeline`)}
          aria-label="Back to timeline"
        >
          <ArrowLeft size={14} />
          <span>Back to Timeline</span>
        </button>

        <button
          className="pdf-btn-ask"
          style={{ height: '36px', padding: '0 16px', fontSize: '13px' }}
          onClick={() => navigate(`/patients/${patient.id}/query?record=${record.id}&q=${encodeURIComponent('What does this record say?')}`)}
        >
          <Sparkles size={13} style={{ marginRight: '4px' }} />
          Ask question about this record
        </button>
      </div>

      {/* Record Main Reading Paper */}
      <div className="pdf-summary-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {getDocTypeBadge(record.doc_type)}
            <span style={{ fontSize: '12px', color: '#6b7280', fontFamily: 'monospace' }}>
              {record.display_date || record.doc_date}
            </span>
          </div>

          <button
            className="pdf-citation-pill"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            onClick={handleCopy}
          >
            {copied ? <Check size={12} color="#059669" /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
        </div>

        <h1 className="pdf-patient-heading" style={{ fontSize: '20px', marginBottom: '4px' }}>
          {record.title}
        </h1>
        <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>
          {record.filename} · {record.page_count || 1} pages · Status: {record.status || 'Indexed'}
        </div>

        {/* Monospace Reading Content */}
        <pre
          style={{
            background: '#f9fafb',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '16px',
            fontFamily: 'monospace',
            fontSize: '12.5px',
            lineHeight: '1.65',
            color: '#1f2937',
            whiteSpace: 'pre-wrap',
            overflowX: 'auto'
          }}
        >
          {record.content || record.summary}
        </pre>
      </div>
    </div>
  );
}
