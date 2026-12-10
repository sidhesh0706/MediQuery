import React, { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Upload, FlaskConical } from 'lucide-react';
import { usePatient } from '../context/PatientContext';
import { demoQuestion, demoRecordText, demoRecordTitle, maxRecordBytes } from '../context/presentationRecords';

const types = {
  consultation: 'Consultation',
  consultation_note: 'Consultation',
  lab_report: 'Lab report',
  radiology: 'Radiology',
  discharge_summary: 'Discharge summary',
  prescription: 'Prescription',
  other: 'Other clinical record'
};

function today() {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export default function DocumentsPage() {
  const { id } = useParams();
  return <ChartDocuments key={id} id={id} />;
}

function ChartDocuments({ id }) {
  const { patients, getPatientRecords, addDocument } = usePatient();
  const patient = patients.find(item => String(item.id) === id);
  const records = patient ? getPatientRecords(patient.id) : [];
  const fileInput = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [reading, setReading] = useState(false);
  const [title, setTitle] = useState('');
  const [filename, setFilename] = useState('');
  const [recordDate, setRecordDate] = useState(today);
  const [kind, setKind] = useState('lab_report');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(null);

  if (!patient) return <div className="pdf-page-container"><Link to="/patients">Return to patients</Link></div>;
  const root = `/patients/${patient.id}`;

  async function readFile(file) {
    if (!file || reading) return;
    setError('');
    if (!/\.txt$/i.test(file.name) || file.size > maxRecordBytes) {
      setError('Choose a .txt file up to 32 KB. You can also paste synthetic record text below.');
      return;
    }
    setReading(true);
    try {
      const text = await file.text();
      if (!text.trim() || /[\u0000\uFFFD]/u.test(text)) {
        setError('Use a nonempty UTF-8 text file.');
        return;
      }
      setTitle(file.name.replace(/\.txt$/i, '').slice(0, 80));
      setContent(text);
      setFilename(file.name);
      setSaved(null);
    } catch {
      setError('Could not read this file. Try selecting it again or paste the text.');
    } finally {
      setReading(false);
    }
  }

  function saveRecord(event) {
    event.preventDefault();
    setError('');
    const text = content.trim();
    if (!title.trim() || !recordDate || !text) {
      setError('Enter a title, date, and record text.');
      return;
    }
    if (new TextEncoder().encode(text).length > maxRecordBytes) {
      setError('Keep each synthetic record under 32 KB.');
      return;
    }
    const nextId = Math.max(Date.now(), ...records.map(record => record.id + 1));
    const file = filename || `${title.trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'record'}.txt`;
    addDocument(patient.id, {
      id: nextId, filename: file, title: title.trim(), localDemo: true,
      doc_type: kind, doc_date: recordDate, page_count: 1, content: text,
      summary: text.split('\n')[0].slice(0, 160), status: 'Local demo'
    });
    setSaved({ id: nextId, title: title.trim(), question: /\bhba1c\b/i.test(text) ? demoQuestion : 'What does this record say?' });
    setTitle('');
    setFilename('');
    setContent('');
  }

  return (
    <div className="pdf-page-container">
      <header className="pdf-documents-header-block">
        <h1 className="pdf-page-heading">Documents</h1>
        <p className="pdf-documents-subheading">{patient.name} · {records.length} records</p>
      </header>
      <form className="presentation-form" onSubmit={saveRecord}>
        <h2>Add a synthetic record</h2>
        <p>Paste text or import a UTF-8 .txt file up to 32 KB. Review the extracted text before saving.</p>
        <div className={`pdf-dropzone-box ${dragOver ? 'pdf-dropzone-active' : ''}`}
          onDragOver={event => { event.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={event => { event.preventDefault(); setDragOver(false); void readFile(event.dataTransfer.files[0]); }}>
          <input ref={fileInput} type="file" hidden accept=".txt,text/plain"
            onChange={event => { void readFile(event.target.files[0]); event.target.value = ''; }} />
          <button className="pdf-btn-choose-files" type="button" disabled={reading} onClick={() => fileInput.current?.click()}>
            <Upload size={15} aria-hidden="true" /> {reading ? 'Reading file…' : 'Choose or drop a .txt file'}
          </button>
          <button className="pdf-btn-download-report" type="button" disabled={reading} onClick={() => {
            setTitle(demoRecordTitle);
            setContent(demoRecordText);
            setFilename('');
            setKind('lab_report');
            setError('');
            setSaved(null);
          }}>
            <FlaskConical size={15} aria-hidden="true" /> Use sample lab panel
          </button>
          <a className="presentation-sample-download"
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(demoRecordText)}`}
            download="follow-up-lab-panel.txt">Download sample .txt</a>
        </div>
        <div className="presentation-fields">
          <label>Record title<input required maxLength={80} value={title} onChange={e => setTitle(e.target.value)} /></label>
          <label>Record date<input required type="date" value={recordDate} onChange={e => setRecordDate(e.target.value)} /></label>
          <label>Record type<select value={kind} onChange={e => setKind(e.target.value)}>
            {Object.entries(types).filter(([key]) => key !== 'consultation_note').map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
        </div>
        <label>Record text<textarea required rows={5} maxLength={maxRecordBytes} value={content} onChange={e => setContent(e.target.value)} /></label>
        {filename && <p>Imported from {filename}</p>}
        {error && <p className="query-error" role="alert">{error}</p>}
        <div className="presentation-actions"><button className="pdf-btn-ask" disabled={reading}>Save to chart</button></div>
        {saved && (
          <div className="pdf-toast-banner" role="status">
            <span>Saved {saved.title}.</span>
            <Link to={`${root}/query?record=${saved.id}&q=${encodeURIComponent(saved.question)}`}>Ask about this record</Link>
          </div>
        )}
      </form>
      <div className="pdf-documents-table-wrapper">
        <table className="pdf-documents-table">
          <thead><tr><th scope="col">File</th><th scope="col">Type</th><th scope="col">Date</th><th scope="col">Status</th></tr></thead>
          <tbody>
            {records.length === 0 && <tr><td colSpan={4}>No records yet. Add one above to start.</td></tr>}
            {records.map(record => (
              <tr key={record.id}>
                <td><Link className="pdf-file-name" to={`${root}/records/${record.id}`}>{record.filename}</Link></td>
                <td>{types[record.doc_type] || 'Clinical record'}</td>
                <td>{record.display_date || record.doc_date || '—'}</td>
                <td>{record.status || 'Sample fixture'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
