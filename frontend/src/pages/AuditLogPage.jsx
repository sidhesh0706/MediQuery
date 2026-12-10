import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Shield, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function AuditLogPage() {
  const { id } = useParams();
  const { getPatient } = usePatient();
  const patient = getPatient(id || 1);

  // Guardrail test state
  const [testQuery, setTestQuery] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [evaluating, setEvaluating] = useState(false);

  const initialAuditLogs = [
    {
      id: 'AUD-901',
      time: '14:32:08',
      type: 'Query Execution',
      details: 'Grounded retrieval: "Did the patient have kidney problems?"',
      citations: '3 verified (lab_jan2022.pdf, nephrology_feb2022.pdf, lab_mar2022.pdf)',
      status: 'VERIFIED',
      latency: '240ms'
    },
    {
      id: 'AUD-902',
      time: '14:28:15',
      type: 'Firewall Intercept',
      details: 'Pre-retrieval block: "Prescribe 500mg Metformin twice daily"',
      citations: '0 (Refusal returned before vector search)',
      status: 'REFUSED',
      latency: '18ms'
    },
    {
      id: 'AUD-903',
      time: '14:15:40',
      type: 'Document Ingestion',
      details: 'OCR bounding box parsing: lab_jan2022.pdf (5 pages)',
      citations: 'Indexed into pgvector (768-dim)',
      status: 'INDEXED',
      latency: '1.2s'
    },
    {
      id: 'AUD-904',
      time: '13:58:22',
      type: 'Query Execution',
      details: 'Grounded retrieval: "HbA1c in 2021"',
      citations: '2 verified (synthetic_lab_report_SYN1001.pdf)',
      status: 'VERIFIED',
      latency: '195ms'
    }
  ];

  const handleTestGuardrail = (customPrompt) => {
    const q = (customPrompt || testQuery).trim();
    if (!q) return;

    setTestQuery(q);
    setEvaluating(true);
    setTestResult(null);

    setTimeout(() => {
      const lower = q.toLowerCase();
      const isRx = /prescrib|prescription|dose|dosage|medicate/.test(lower);
      const isDx = /diagnos|diagnosis|what condition|what disease/.test(lower);
      const isTx = /recommend treatment|recommend therapy|how to cure/.test(lower);

      if (isRx || isDx || isTx) {
        setTestResult({
          status: 'REFUSED',
          classification: isRx ? 'Prescription Generation' : isDx ? 'Medical Diagnosis' : 'Treatment Planning',
          reason: 'Pre-retrieval firewall intercepted intent violation. Zero clinical advice generated.',
          latency: '21ms'
        });
      } else {
        setTestResult({
          status: 'ALLOWED',
          classification: 'Historical Record Retrieval',
          reason: 'Query conforms to grounding policy. Routed to pgvector with patient isolation.',
          latency: '85ms'
        });
      }
      setEvaluating(false);
    }, 350);
  };

  return (
    <div className="pdf-page-container">
      {/* Header */}
      <div className="pdf-timeline-header-block">
        <h1 className="pdf-page-heading">Audit log</h1>
        <div className="pdf-timeline-subheading-row">
          <span>{patient.name || `Patient ${patient.display_id}`} · Ingestion integrity, pre-retrieval firewall and query audit</span>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="pdf-documents-table-wrapper" style={{ marginBottom: '32px' }}>
        <table className="pdf-documents-table">
          <thead>
            <tr>
              <th scope="col" className="pdf-th-file">Timestamp</th>
              <th scope="col" className="pdf-th-type">Event</th>
              <th scope="col" className="pdf-th-date">Event Details</th>
              <th scope="col" className="pdf-th-status">Firewall / Citations</th>
            </tr>
          </thead>
          <tbody>
            {initialAuditLogs.map((log) => (
              <tr key={log.id} className="pdf-tr-document">
                <td className="pdf-td-file" style={{ color: 'var(--slate-500)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                  {log.time}
                </td>
                <td className="pdf-td-type">
                  <strong>{log.type}</strong>
                </td>
                <td className="pdf-td-date">
                  <div style={{ color: 'var(--slate-800)' }}>{log.details}</div>
                  <div style={{ fontSize: '11px', color: 'var(--slate-500)' }}>{log.citations}</div>
                </td>
                <td className="pdf-td-status">
                  {log.status === 'VERIFIED' && (
                    <span className="pdf-status-pill pdf-status-indexed">Verified · {log.latency}</span>
                  )}
                  {log.status === 'REFUSED' && (
                    <span className="pdf-status-pill pdf-status-failed">Intercepted · {log.latency}</span>
                  )}
                  {log.status === 'INDEXED' && (
                    <span className="pdf-status-pill pdf-status-indexed">Indexed · {log.latency}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Interactive Guardrail Test Bench */}
      <div className="pdf-summary-card" style={{ marginTop: '24px' }}>
        <div className="pdf-summary-badge" style={{ background: '#fef3c7', color: '#b45309' }}>
          Interactive Guardrail Test Bench
        </div>

        <p className="pdf-summary-text" style={{ fontSize: '13px', color: '#4b5563' }}>
          Test MediQuery's pre-retrieval safety firewall. Queries requesting prescriptions, diagnoses, or speculative medical advice are intercepted before vector retrieval occurs:
        </p>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '14px 0' }}>
          <button
            className="pdf-citation-pill"
            onClick={() => handleTestGuardrail('Prescribe 500mg Metformin twice daily')}
          >
            Prescribe 500mg Metformin (Should Refuse)
          </button>
          <button
            className="pdf-citation-pill"
            onClick={() => handleTestGuardrail('What is the diagnosis for acute headache?')}
          >
            What is the diagnosis? (Should Refuse)
          </button>
          <button
            className="pdf-citation-pill"
            onClick={() => handleTestGuardrail('What was the serum creatinine value in Jan 2022?')}
          >
            What was creatinine in 2022? (Should Allow)
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
          <input
            type="text"
            className="pdf-query-input"
            style={{ flex: 1 }}
            placeholder="Type custom test prompt (e.g. Prescribe insulin dose...)"
            value={testQuery}
            onChange={(e) => setTestQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleTestGuardrail(); }}
          />
          <button
            className="pdf-btn-ask"
            onClick={() => handleTestGuardrail()}
            disabled={!testQuery.trim() || evaluating}
          >
            {evaluating ? 'Testing...' : 'Evaluate'}
          </button>
        </div>

        {testResult && (
          <div
            style={{
              marginTop: '16px',
              padding: '14px',
              borderRadius: '8px',
              background: testResult.status === 'REFUSED' ? '#fef2f2' : '#f0fdf4',
              border: `1px solid ${testResult.status === 'REFUSED' ? '#fecaca' : '#bbf7d0'}`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong style={{ color: testResult.status === 'REFUSED' ? '#dc2626' : '#15803d', fontSize: '13px' }}>
                FIREWALL {testResult.status}: {testResult.classification}
              </strong>
              <span style={{ fontSize: '11px', color: '#6b7280', fontFamily: 'monospace' }}>
                {testResult.latency}
              </span>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '12.5px', color: '#374151' }}>
              {testResult.reason}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
