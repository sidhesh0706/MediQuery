import React, { useState } from 'react';
import { Shield, X, ShieldAlert } from 'lucide-react';

export default function SafetyBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [showModal, setShowModal] = useState(false);

  if (dismissed) return null;

  return (
    <>
      <aside className="safety-strip-banner" role="status" aria-label="Clinical disclaimer">
        <div className="safety-strip-content">
          <span className="safety-pill-indicator">
            <Shield size={12} aria-hidden="true" />
            Safety Notice
          </span>
          <span className="safety-strip-text">
            MediQuery is an assistive retrieval tool for historical synthetic records. It does <strong>not</strong> provide medical diagnoses, treatment recommendations, or prescriptions.
          </span>
          <button
            className="safety-strip-learn"
            onClick={() => setShowModal(true)}
          >
            Learn more
          </button>
        </div>
        <button
          className="btn-dismiss-strip"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss safety notice"
          title="Dismiss notice"
        >
          <X size={14} />
        </button>
      </aside>

      {/* Learn More Modal */}
      {showModal && (
        <div className="modal-scrim" role="dialog" aria-modal="true" aria-labelledby="safety-modal-title">
          <div className="modal-dialog-box">
            <div className="modal-header-section">
              <h2 id="safety-modal-title" className="modal-title-main">
                <Shield size={17} color="#0284c7" aria-hidden="true" />
                <span>Clinical Guardrails & Operating Boundaries</span>
              </h2>
              <button
                className="btn-modal-close"
                onClick={() => setShowModal(false)}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body-content" style={{ fontSize: '13px', color: 'var(--slate-700)', lineHeight: 1.6 }}>
              <p>
                <strong>MediQuery</strong> operates under strict technical safety constraints to prevent clinical hallucination or unauthorized medical advice:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                <div style={{ background: 'var(--slate-50)', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                  <strong style={{ color: 'var(--slate-900)' }}>1. Pre-Retrieval Intent Interception:</strong>
                  <div>Queries requesting a medical diagnosis, medication prescription, or dosage formulation trigger an immediate fixed refusal before retrieval occurs.</div>
                </div>

                <div style={{ background: 'var(--slate-50)', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                  <strong style={{ color: 'var(--slate-900)' }}>2. Sentence-Level Citation Enforcement:</strong>
                  <div>Every generated statement is mapped to a verified document and page number. Uncited sentences are stripped during post-processing.</div>
                </div>

                <div style={{ background: 'var(--slate-50)', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                  <strong style={{ color: 'var(--slate-900)' }}>3. Patient Isolation:</strong>
                  <div>Retrieval queries strictly filter by the active <code>patient_id</code> in the PostgreSQL vector index, eliminating cross-patient contamination.</div>
                </div>
              </div>
            </div>

            <div className="modal-footer-section">
              <button
                className="btn-search-primary"
                onClick={() => setShowModal(false)}
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
