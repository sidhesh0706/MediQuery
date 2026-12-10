import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowUpDown } from 'lucide-react';
import { usePatient } from '../context/PatientContext';

export default function TimelinePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPatient, getPatientRecords } = usePatient();

  const patient = getPatient(id || 1);
  const records = getPatientRecords(patient.id);

  // Filter state
  const [selectedType, setSelectedType] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' = oldest to newest, 'desc' = newest to oldest

  const filterTabs = [
    { id: 'all', label: 'All' },
    { id: 'lab_report', label: 'Lab reports' },
    { id: 'consultation', label: 'Consultations' },
    { id: 'radiology', label: 'Radiology' },
    { id: 'discharge_summary', label: 'Discharge' }
  ];

  // Filter & Sort
  const filteredRecords = useMemo(() => {
    let result = [...records];

    if (selectedType !== 'all') {
      result = result.filter(r => r.doc_type === selectedType);
    }

    result.sort((a, b) => {
      const dateA = a.doc_date || '0000-00-00';
      const dateB = b.doc_date || '0000-00-00';
      return sortOrder === 'asc' ? dateA.localeCompare(dateB) : dateB.localeCompare(dateA);
    });

    return result;
  }, [records, selectedType, sortOrder]);

  // Group by Year
  const groupedByYear = useMemo(() => {
    const groups = {};
    filteredRecords.forEach(rec => {
      const year = rec.doc_date ? rec.doc_date.substring(0, 4) : 'Other';
      if (!groups[year]) groups[year] = [];
      groups[year].push(rec);
    });

    const sortedYears = Object.keys(groups).sort((a, b) => {
      return sortOrder === 'asc' ? a.localeCompare(b) : b.localeCompare(a);
    });

    return sortedYears.map(year => ({
      year,
      records: groups[year]
    }));
  }, [filteredRecords, sortOrder]);

  const formatShortDate = (rec) => {
    if (rec.short_date) return rec.short_date;
    if (!rec.doc_date) return '—';
    try {
      const d = new Date(rec.doc_date);
      if (isNaN(d.getTime())) return rec.doc_date;
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    } catch {
      return rec.doc_date;
    }
  };

  const getDocTypeBadge = (docType) => {
    switch (docType) {
      case 'lab_report':
        return <span className="pdf-type-badge pdf-badge-lab">Lab report</span>;
      case 'consultation':
        return <span className="pdf-type-badge pdf-badge-consult">Consultation</span>;
      case 'radiology':
        return <span className="pdf-type-badge pdf-badge-rad">Radiology</span>;
      case 'discharge_summary':
        return <span className="pdf-type-badge pdf-badge-discharge">Discharge</span>;
      case 'prescription':
        return <span className="pdf-type-badge pdf-badge-rx">Prescription</span>;
      default:
        return <span className="pdf-type-badge pdf-badge-other">Record</span>;
    }
  };

  return (
    <div className="pdf-page-container">
      {/* Header Matching PDF Page 2 */}
      <div className="pdf-timeline-header-block">
        <h1 className="pdf-page-heading">Timeline</h1>
        <div className="pdf-timeline-subheading-row">
          <span>{patient.name || `Patient ${patient.display_id}`} · </span>
          <button
            className="pdf-btn-toggle-sort"
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            title="Click to toggle chronological sort"
          >
            <span>{sortOrder === 'asc' ? 'oldest to newest' : 'newest to oldest'}</span>
            <ArrowUpDown size={12} />
          </button>
        </div>
      </div>

      {/* Filter Tabs Matching PDF Page 2 */}
      <div className="pdf-filter-pills-row" role="tablist" aria-label="Record category filters">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={selectedType === tab.id}
            className={`pdf-filter-pill ${selectedType === tab.id ? 'pdf-filter-pill-active' : ''}`}
            onClick={() => setSelectedType(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chronological Vertical Grouping Matching PDF Page 2 */}
      <div className="pdf-timeline-stream">
        {groupedByYear.length === 0 ? (
          <div className="pdf-empty-card">
            No records match the selected category filter.
          </div>
        ) : (
          groupedByYear.map(({ year, records: yearRecords }) => (
            <div key={year} className="pdf-year-section">
              <div className="pdf-year-label">{year}</div>

              <div className="pdf-timeline-entries-list">
                {yearRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="pdf-timeline-row-item"
                    onClick={() => navigate(`/patients/${patient.id}/records/${rec.id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        navigate(`/patients/${patient.id}/records/${rec.id}`);
                      }
                    }}
                  >
                    {/* Left Date Column */}
                    <div className="pdf-timeline-date-col">
                      {formatShortDate(rec)}
                    </div>

                    {/* Right Card Column */}
                    <div className="pdf-timeline-card-box">
                      <div className="pdf-timeline-card-badge-line">
                        {getDocTypeBadge(rec.doc_type)}
                      </div>
                      <div className="pdf-timeline-card-title">
                        {rec.title}
                      </div>
                      <div className="pdf-timeline-card-meta">
                        {rec.filename} · {rec.page_count || 1} {rec.page_count === 1 ? 'page' : 'pages'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
