import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Sparkles,
  ArrowRight,
  User,
  Calendar,
  AlertCircle,
  Activity,
  Layers,
  ChevronRight
} from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function OverviewPage() {
  const { activePatient, activeRecords } = usePatient();
  const navigate = useNavigate();

  // 3 Most recent records
  const recentRecords = [...activeRecords]
    .sort((a, b) => b.doc_date.localeCompare(a.doc_date))
    .slice(0, 3);

  const conditionCount = activePatient.conditions.split(',').length;

  return (
    <div className="page-content-wrapper">
      {/* Welcome & Context Header */}
      <section className="welcome-hero-card">
        <div className="hero-titles">
          <h1 className="hero-heading">Clinical History Workspace</h1>
          <p className="hero-subheading">
            Grounded retrospective retrieval and longitudinal history review for ambulatory consultations.
          </p>
        </div>
        <div className="hero-primary-actions">
          <button
            className="btn-primary-action"
            onClick={() => navigate(`/patients/${activePatient.id}/timeline`)}
          >
            <Clock size={16} />
            <span>Continue reviewing records</span>
            <ArrowRight size={14} />
          </button>
          <button
            className="btn-secondary-action"
            onClick={() => navigate(`/patients/${activePatient.id}/query`)}
          >
            <Sparkles size={16} color="#0284c7" />
            <span>Ask a clinical question</span>
          </button>
        </div>
      </section>

      {/* Active Patient Key Metrics Grid */}
      <section className="metrics-dashboard-grid" aria-label="Key Clinical Metrics">
        <div className="metric-stat-card">
          <div className="metric-stat-header">
            <span className="metric-stat-title">Active MRN</span>
            <User size={15} color="#64748b" />
          </div>
          <div className="metric-stat-value">{activePatient.display_id}</div>
          <div className="metric-stat-desc">
            {activePatient.age_sex} • DOB: {activePatient.dob}
          </div>
        </div>

        <div className="metric-stat-card">
          <div className="metric-stat-header">
            <span className="metric-stat-title">Total Records</span>
            <FileText size={15} color="#0284c7" />
          </div>
          <div className="metric-stat-value">{activeRecords.length}</div>
          <div className="metric-stat-desc">
            Indexed in pgvector repository
          </div>
        </div>

        <div className="metric-stat-card">
          <div className="metric-stat-header">
            <span className="metric-stat-title">Latest Record Date</span>
            <Calendar size={15} color="#059669" />
          </div>
          <div className="metric-stat-value" style={{ fontSize: '18px', fontFamily: 'var(--font-mono)' }}>
            {activePatient.latest_record}
          </div>
          <div className="metric-stat-desc">
            Most recent outpatient encounter
          </div>
        </div>

        <div className="metric-stat-card">
          <div className="metric-stat-header">
            <span className="metric-stat-title">Active Conditions</span>
            <Activity size={15} color="#d97706" />
          </div>
          <div className="metric-stat-value">{conditionCount}</div>
          <div className="metric-stat-desc" title={activePatient.conditions}>
            {activePatient.conditions.split(',')[0]}...
          </div>
        </div>
      </section>

      {/* Recent Records Strip */}
      <section className="recent-activity-section">
        <div className="section-header-row">
          <div>
            <h2 className="section-title-text">Recent Longitudinal Records</h2>
            <p className="section-desc-text">Showing the 3 most recent entries for patient {activePatient.display_id}.</p>
          </div>
          <Link
            to={`/patients/${activePatient.id}/timeline`}
            className="link-view-all"
          >
            <span>View all {activeRecords.length} records</span>
            <ChevronRight size={14} />
          </Link>
        </div>

        <div className="recent-records-grid">
          {recentRecords.map(doc => (
            <article
              key={doc.id}
              className="recent-record-card"
              onClick={() => navigate(`/patients/${activePatient.id}/records/${doc.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/patients/${activePatient.id}/records/${doc.id}`); }}
              aria-label={`Open record: ${doc.title}`}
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
                <span className="open-record-label">Open record →</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
