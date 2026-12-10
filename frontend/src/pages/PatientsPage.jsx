import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, UserPlus } from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function PatientsPage() {
  const { patients, activePatientId, setActivePatientId, getPatientRecords, addDemoPatient } = usePatient();
  const [searchTerm, setSearchTerm] = useState('');
  const [demoName, setDemoName] = useState('');
  const navigate = useNavigate();

  const filteredPatients = patients.filter(p => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      p.display_id.toLowerCase().includes(q) ||
      (p.conditions && p.conditions.toLowerCase().includes(q)) ||
      (p.name && p.name.toLowerCase().includes(q))
    );
  });

  const handleSelectPatient = (id) => {
    setActivePatientId(id);
    navigate(`/patients/${id}/query`);
  };

  return (
    <div className="pdf-page-container">
      {/* Header */}
      <div className="pdf-timeline-header-block">
        <h1 className="pdf-page-heading">Patients Directory</h1>
        <div className="pdf-timeline-subheading-row">
          <span>Select a synthetic patient cohort to review timeline and query records</span>
        </div>
      </div>

      <form className="presentation-form" onSubmit={event => {
        event.preventDefault();
        const name = demoName.trim();
        if (!name) return;
        const id = addDemoPatient(name);
        setActivePatientId(id);
        navigate(`/patients/${id}/documents`);
      }}>
        <h2>Create a demo patient</h2>
        <p>Use a fictional name and synthetic records. Demo data stays in this browser tab.</p>
        <div className="presentation-fields">
          <label>Demo patient name
            <input value={demoName} onChange={event => setDemoName(event.target.value)} placeholder="e.g. Demo Patient A" maxLength={60} required />
          </label>
          <button className="pdf-btn-ask" disabled={!demoName.trim()}>
            <UserPlus size={16} aria-hidden="true" /> Create patient
          </button>
        </div>
      </form>

      <div style={{ marginBottom: '24px' }}>
        <input
          type="text"
          className="pdf-query-input"
          style={{ width: '100%', maxWidth: '480px' }}
          placeholder="Search by ID (e.g. P-0042) or condition (e.g. Diabetes)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search patients"
        />
      </div>

      {/* Patient Cards List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {filteredPatients.map(p => {
          const isSelected = p.id === activePatientId;
          const recCount = getPatientRecords(p.id).length;

          return (
            <div
              key={p.id}
              className="pdf-timeline-card-box"
              style={{
                borderColor: isSelected ? 'var(--brand-teal)' : 'var(--slate-200)',
                cursor: 'pointer'
              }}
              onClick={() => handleSelectPatient(p.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSelectPatient(p.id); }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--slate-900)' }}>
                  {p.name || `Patient ${p.display_id}`}
                </span>
                {isSelected && (
                  <span className="pdf-status-pill pdf-status-indexed">Active Context</span>
                )}
              </div>

              <div style={{ fontSize: '12px', color: 'var(--slate-500)', marginBottom: '8px' }}>
                {p.age_sex && p.dob ? p.age_sex + ' · DOB: ' + p.dob + ' · ' : ''}{recCount} documents
              </div>

              <div style={{ fontSize: '12.5px', color: 'var(--slate-700)', lineHeight: 1.4, marginBottom: '12px' }}>
                {p.conditions}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', fontSize: '12px', fontWeight: 600, color: 'var(--brand-teal)' }}>
                <span>Open Patient Workspace</span>
                <ChevronRight size={13} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
