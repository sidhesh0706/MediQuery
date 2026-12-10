import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  User,
  Calendar,
  Clock,
  Sparkles,
  Upload,
  ArrowRight,
  FileText,
  Activity,
  Layers,
  Heart,
  ChevronRight
} from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function PatientOverviewPage() {
  const { id } = useParams();
  const { getPatient, getPatientRecords, setActivePatientId } = usePatient();
  const navigate = useNavigate();

  const patient = getPatient(id);
  const records = getPatientRecords(patient.id);

  // Group stats by document type
  const typeCounts = records.reduce((acc, r) => {
    acc[r.doc_type] = (acc[r.doc_type] || 0) + 1;
    return acc;
  }, {});

  const recentRecords = [...records]
    .sort((a, b) => b.doc_date.localeCompare(a.doc_date))
    .slice(0, 4);

  return (
    <div className="page-content-wrapper">
      {/* Patient Hero Demographic Card */}
      <section className="patient-overview-hero">
        <div className="hero-demographics-col">
          <div className="patient-avatar-box">
            <User size={24} />
          </div>
          <div>
            <div className="hero-patient-id">{patient.display_id}</div>
            <div className="hero-patient-meta">
              <span>{patient.age_sex}</span> • <span>DOB: {patient.dob}</span> • <span>Blood Group: {patient.blood_group}</span>
            </div>
            <div className="hero-patient-pcp">Primary Care: {patient.pcp}</div>
          </div>
        </div>

        {/* Primary Patient Quick Actions */}
        <div className="hero-actions-col">
          <button
            className="btn-primary-action"
            onClick={() => navigate(`/patients/${patient.id}/timeline`)}
          >
            <Clock size={15} />
            <span>View Timeline</span>
          </button>
          <button
            className="btn-secondary-action"
            onClick={() => navigate(`/patients/${patient.id}/query`)}
          >
            <Sparkles size={15} color="#0284c7" />
            <span>Ask a Question</span>
          </button>
          <button
            className="btn-secondary-action"
            onClick={() => navigate(`/patients/${patient.id}/upload`)}
          >
            <Upload size={15} />
            <span>Upload Record</span>
          </button>
        </div>
      </section>

      {/* Conditions & Allergies Banner */}
      <section className="patient-clinical-flags-grid">
        <div className="flag-card">
          <div className="flag-card-header">
            <Activity size={15} color="#d97706" />
            <span>Documented Chronic Conditions</span>
          </div>
          <div className="flag-card-content">
            {patient.conditions.split(',').map((c, i) => (
              <span key={i} className="condition-tag-item">{c.trim()}</span>
            ))}
          </div>
        </div>

        <div className="flag-card">
          <div className="flag-card-header">
            <Heart size={15} color="#dc2626" />
            <span>Documented Allergies</span>
          </div>
          <div className="flag-card-content">
            <span className="allergy-tag-item">{patient.allergies}</span>
          </div>
        </div>
      </section>

      {/* High-Level Records Statistics by Document Type */}
      <section className="record-stats-summary-card">
        <h2 className="stats-card-heading">Clinical Document Distribution ({records.length} total)</h2>
        <div className="doc-distribution-grid">
          <div className="dist-item">
            <span className="dist-label">Laboratory Reports</span>
            <span className="dist-count">{typeCounts['lab_report'] || 0}</span>
          </div>
          <div className="dist-item">
            <span className="dist-label">Consultation Notes</span>
            <span className="dist-count">{typeCounts['consultation_note'] || 0}</span>
          </div>
          <div className="dist-item">
            <span className="dist-label">Prescription Orders</span>
            <span className="dist-count">{typeCounts['prescription'] || 0}</span>
          </div>
          <div className="dist-item">
            <span className="dist-label">Radiology / Imaging</span>
            <span className="dist-count">{typeCounts['radiology_report'] || 0}</span>
          </div>
          <div className="dist-item">
            <span className="dist-label">Discharge Summaries</span>
            <span className="dist-count">{typeCounts['discharge_summary'] || 0}</span>
          </div>
        </div>
      </section>

      {/* Recent Longitudinal Activity */}
      <section className="recent-activity-section">
        <div className="section-header-row">
          <div>
            <h2 className="section-title-text">Recent Longitudinal Encounters</h2>
            <p className="section-desc-text">Latest verified records indexed in repository.</p>
          </div>
          <Link
            to={`/patients/${patient.id}/timeline`}
            className="link-view-all"
          >
            <span>Open complete timeline ({records.length} records)</span>
            <ChevronRight size={14} />
          </Link>
        </div>

        <div className="recent-records-grid">
          {recentRecords.map(doc => (
            <article
              key={doc.id}
              className="recent-record-card"
              onClick={() => navigate(`/patients/${patient.id}/records/${doc.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/patients/${patient.id}/records/${doc.id}`); }}
            >
              <div className="recent-card-top">
                <span className="date-badge-mono">{doc.doc_date}</span>
                <span className={`record-type-pill pill-${doc.doc_type}`}>
                  {doc.doc_type.replace('_', ' ')}
                </span>
              </div>
              <h3 className="recent-record-title">{doc.title}</h3>
              <p className="recent-record-summary">{doc.summary}</p>
              <div className="recent-card-footer">
                <span>{doc.filename}</span>
                <span className="open-record-label">View details →</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
