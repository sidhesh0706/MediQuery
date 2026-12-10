import React, { useEffect, useState } from 'react';
import { BrowserRouter, HashRouter, Link, Navigate, Route, Routes, matchPath, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, PanelLeftOpen, UserRound } from 'lucide-react';
import { PatientProvider, usePatient } from './context/PatientContext';
import Sidebar from './components/Sidebar';
import ClinicalQueryPage from './pages/ClinicalQueryPage';
import TimelinePage from './pages/TimelinePage';
import DocumentsPage from './pages/DocumentsPage';
import AuditLogPage from './pages/AuditLogPage';
import RecordDetailPage from './pages/RecordDetailPage';
import PatientsPage from './pages/PatientsPage';
import './App.css';

const sections = {
  query: 'Ask records',
  timeline: 'Timeline',
  documents: 'Documents',
  audit: 'Audit log',
  records: 'Record details'
};
const mobileQuery = '(max-width: 768px)';

function WorkspaceLayout() {
  const { activePatient, patients, setActivePatientId } = usePatient();
  const location = useLocation();
  const navigate = useNavigate();
  const match = matchPath('/patients/:id/:section/*', location.pathname);
  const routePatient = patients.find(patient => String(patient.id) === match?.params.id);
  const patient = routePatient || activePatient;
  const activeId = patient.id;
  const section = match?.params.section;
  const directory = location.pathname === '/patients';
  const [desktopOpen, setDesktopOpen] = useState(() => {
    try {
      return localStorage.getItem('mediquery_sidebar_open') !== 'false';
    } catch {
      return true;
    }
  });
  const [mobile, setMobile] = useState(() => window.matchMedia(mobileQuery).matches);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarOpen = mobile ? mobileOpen : desktopOpen;

  useEffect(() => {
    const media = window.matchMedia(mobileQuery);
    const updateSize = () => {
      setMobile(media.matches);
      setMobileOpen(false);
    };
    media.addEventListener('change', updateSize);
    return () => media.removeEventListener('change', updateSize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('mediquery_sidebar_open', String(desktopOpen));
    } catch {}
  }, [desktopOpen]);

  useEffect(() => {
    if (routePatient) setActivePatientId(routePatient.id);
  }, [routePatient, setActivePatientId]);

  const closeNavigation = () => mobile ? setMobileOpen(false) : setDesktopOpen(false);

  return (
    <div className={`pdf-workspace-shell ${sidebarOpen ? 'sidebar-is-open' : 'sidebar-is-closed'}`}>
      <a className="workspace-skip-link" href="#main-content" onClick={event => {
        event.preventDefault();
        document.getElementById('main-content')?.focus();
      }}>Skip to content</a>
      {mobile && sidebarOpen && (
        <button className="workspace-nav-scrim" type="button" aria-label="Close navigation" onClick={closeNavigation} tabIndex={-1} />
      )}
      {sidebarOpen && (
        <div className="pdf-sidebar-wrapper" id="workspace-navigation">
          <Sidebar patientId={activeId} onClose={closeNavigation} onNavClick={() => setMobileOpen(false)} />
        </div>
      )}
      <div className="pdf-main-area">
        <header className="workspace-topbar">
          <div className="workspace-topbar-trail">
            {!sidebarOpen && (
              <button
                className="pdf-btn-open-sidebar"
                type="button"
                onClick={() => mobile ? setMobileOpen(true) : setDesktopOpen(true)}
                aria-label="Open navigation"
              >
                <PanelLeftOpen size={18} aria-hidden="true" />
              </button>
            )}
            <nav className="workspace-breadcrumbs" aria-label="Breadcrumb">
              {directory ? <span aria-current="page">Patients</span> : (
                <>
                  <Link to="/patients">Patients</Link>
                  <ChevronRight size={14} aria-hidden="true" />
                  <span aria-current="page">{sections[section] || 'Ask records'}</span>
                </>
              )}
            </nav>
          </div>
          {!directory && (
            <div className="workspace-patient-switch">
              <UserRound size={16} aria-hidden="true" />
              <select aria-label="Switch patient" value={activeId} onChange={(event) => {
                const nextId = Number(event.target.value);
                setActivePatientId(nextId);
                navigate(`/patients/${nextId}/${section && section !== 'records' ? section : 'query'}`);
              }}>
                {patients.map(item => <option key={item.id} value={item.id}>{item.display_id}</option>)}
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </div>
          )}
        </header>
        <main className="pdf-viewport" id="main-content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Navigate to={`/patients/${activeId}/query`} replace />} />
            <Route path="/ask" element={<Navigate to={`/patients/${activeId}/query`} replace />} />
            <Route path="/timeline" element={<Navigate to={`/patients/${activeId}/timeline`} replace />} />
            <Route path="/documents" element={<Navigate to={`/patients/${activeId}/documents`} replace />} />
            <Route path="/audit" element={<Navigate to={`/patients/${activeId}/audit`} replace />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/patients/:id/query" element={<ClinicalQueryPage key={location.pathname + location.search} />} />
            <Route path="/patients/:id/timeline" element={<TimelinePage />} />
            <Route path="/patients/:id/documents" element={<DocumentsPage />} />
            <Route path="/patients/:id/upload" element={<Navigate to={`/patients/${activeId}/documents`} replace />} />
            <Route path="/patients/:id/audit" element={<AuditLogPage />} />
            <Route path="/patients/:id/records/:recordId" element={<RecordDetailPage />} />
            <Route path="/help" element={<Navigate to={`/patients/${activeId}/audit`} replace />} />
            <Route path="*" element={<Navigate to={`/patients/${activeId}/query`} replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const Router = import.meta.env.VITE_PRESENTATION_FILE === 'true' ? HashRouter : BrowserRouter;
  return <Router><PatientProvider><WorkspaceLayout /></PatientProvider></Router>;
}
