import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, Clock, Sparkles, Upload } from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function MobileNav() {
  const { activePatient } = usePatient();
  const patientId = activePatient.id;

  const items = [
    { to: `/patients/${patientId}/overview`, label: 'Overview', icon: Home },
    { to: '/patients', label: 'Patients', icon: Users },
    { to: `/patients/${patientId}/timeline`, label: 'Timeline', icon: Clock },
    { to: `/patients/${patientId}/query`, label: 'Query', icon: Sparkles },
    { to: `/patients/${patientId}/upload`, label: 'Upload', icon: Upload }
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `mobile-nav-btn ${isActive ? 'active-mobile-btn' : ''}`
            }
          >
            <Icon size={19} aria-hidden="true" />
            <span className="mobile-btn-text">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
