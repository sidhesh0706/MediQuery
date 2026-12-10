import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  ChevronRight,
  Upload,
  User,
  ShieldAlert,
  Search,
  Plus
} from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function Navbar({ onMobileMenuToggle }) {
  const { activePatient, patients, setActivePatientId } = usePatient();
  const location = useLocation();
  const navigate = useNavigate();

  // Generate Breadcrumbs
  const pathParts = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = [];

  if (pathParts.length === 0 || (pathParts[0] === 'patients' && pathParts.length === 1)) {
    breadcrumbs.push({ label: 'Patients Directory', to: '/patients' });
  } else if (pathParts[0] === 'patients' && pathParts[1]) {
    breadcrumbs.push({ label: 'Patients', to: '/patients' });
    breadcrumbs.push({ label: activePatient.display_id, to: `/patients/${activePatient.id}/overview` });

    if (pathParts[2] === 'overview') {
      breadcrumbs.push({ label: 'Overview' });
    } else if (pathParts[2] === 'timeline') {
      breadcrumbs.push({ label: 'Timeline' });
    } else if (pathParts[2] === 'query') {
      breadcrumbs.push({ label: 'Clinical Query' });
    } else if (pathParts[2] === 'upload') {
      breadcrumbs.push({ label: 'Upload' });
    } else if (pathParts[2] === 'records' && pathParts[3]) {
      breadcrumbs.push({ label: 'Timeline', to: `/patients/${activePatient.id}/timeline` });
      breadcrumbs.push({ label: `Record #${pathParts[3]}` });
    }
  } else if (pathParts[0] === 'help') {
    breadcrumbs.push({ label: 'Settings & Safety', to: '/help' });
  }

  return (
    <header className="workspace-header" aria-label="Page Header">
      <div className="header-left-col">
        {/* Mobile Hamburger Button */}
        <button
          className="btn-mobile-menu"
          onClick={onMobileMenuToggle}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>

        {/* Breadcrumb Trail */}
        <nav className="breadcrumb-nav" aria-label="Breadcrumb">
          <ol className="breadcrumb-list">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <li key={idx} className="breadcrumb-item">
                  {crumb.to && !isLast ? (
                    <Link to={crumb.to} className="breadcrumb-link">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="breadcrumb-current" aria-current={isLast ? 'page' : undefined}>
                      {crumb.label}
                    </span>
                  )}
                  {!isLast && <ChevronRight size={13} className="breadcrumb-separator" aria-hidden="true" />}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <div className="header-right-col">
        {/* Subtle Patient Quick Switcher */}
        <div className="header-patient-picker">
          <label htmlFor="global-patient-select" className="header-picker-label">MRN:</label>
          <select
            id="global-patient-select"
            className="header-picker-select"
            value={activePatient.id}
            onChange={(e) => {
              const newId = Number(e.target.value);
              setActivePatientId(newId);
              // If currently on a patient-specific route, redirect to that route for the new patient
              if (location.pathname.includes('/patients/')) {
                const subRoute = location.pathname.split('/')[3] || 'overview';
                navigate(`/patients/${newId}/${subRoute}`);
              }
            }}
            aria-label="Switch active patient MRN"
          >
            {patients.map(p => (
              <option key={p.id} value={p.id}>
                {p.display_id} ({p.age_sex})
              </option>
            ))}
          </select>
        </div>

        {/* Upload Shortcut Button */}
        <button
          className="btn-header-action"
          onClick={() => navigate(`/patients/${activePatient.id}/upload`)}
          aria-label="Upload new record"
        >
          <Upload size={14} />
          <span>Upload</span>
        </button>
      </div>
    </header>
  );
}
