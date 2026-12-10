import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ClipboardList, FileText, HeartPulse, History, PanelLeftClose, Search, Users
} from 'lucide-react';

const recordLinks = [
  { section: 'query', label: 'Ask records', Icon: Search },
  { section: 'timeline', label: 'Patient timeline', Icon: History },
  { section: 'documents', label: 'Documents', Icon: FileText },
  { section: 'audit', label: 'Audit log', Icon: ClipboardList }
];

export default function Sidebar({ patientId, onClose, onNavClick }) {
  return (
    <aside className="pdf-style-sidebar" aria-label="Workspace sidebar">
      <div className="pdf-sidebar-brand-row">
        <NavLink to={`/patients/${patientId}/query`} className="pdf-brand-logo-text" onClick={onNavClick}>
          <span className="workspace-brand-mark"><HeartPulse size={20} aria-hidden="true" /></span>
          MediQuery
        </NavLink>
        <button type="button" className="btn-collapse-sidebar" onClick={onClose} aria-label="Close navigation">
          <PanelLeftClose size={19} aria-hidden="true" />
        </button>
      </div>
      <nav className="pdf-sidebar-nav" aria-label="Main navigation">
        <NavLink to="/patients" end onClick={onNavClick} className="pdf-nav-item">
          <Users size={17} aria-hidden="true" /> Patient directory
        </NavLink>
        <div className="workspace-nav-divider" />
        {recordLinks.map(({ section, label, Icon }) => (
          <NavLink key={section} to={`/patients/${patientId}/${section}`} onClick={onNavClick} className="pdf-nav-item">
            <Icon size={17} aria-hidden="true" /> {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
