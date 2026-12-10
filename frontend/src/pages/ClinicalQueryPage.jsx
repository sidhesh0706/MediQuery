import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Download, FileSearch,
  FileText, History, Search, ShieldCheck, CircleCheck, CircleHelp, Activity
} from 'lucide-react';
import { usePatient } from '../context/PatientContext';
import { downloadReportPDF } from '../components/PdfExportService';
import { searchSyntheticChart } from './searchSyntheticChart';
import { getSyntheticExamples, getSyntheticExampleResult } from './syntheticChartExamples';
import { searchPresentationRecords } from '../context/presentationRecords';
import doctorPortrait from '../assets/mediquery-clinician.webp';

const years = ['2021', '2022', '2023', '2024', '2025', '2026'];
const refusalPatterns = [
  /\b(diagnos(e|is|ing)|what disease does|could this be)\b/i,
  /\b(prescrib(e|ing)|prescription for|what (medication|drug) should i give)\b/i,
  /\b(dosage (advice|recommendation)|how much (mg|dose))\b/i,
  /\b(treatment (plan|recommendation|advice)|how to treat|cure for)\b/i,
  /\b(prognosis|life expectancy|survival rate)\b/i
];
const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

function YearFilter({ label, value, onChange, options }) {
  return (
    <label className="query-year-filter">
      <span>{label}</span>
      <select value={value} onChange={event => onChange(event.target.value)}>
        <option value="">Any year</option>
        {options.map(year => <option key={year} value={year}>{year}</option>)}
      </select>
    </label>
  );
}

function SourceLink({ source, patientId, recordIds, children, className }) {
  const recordId = source.document_id ?? source.docId;
  return recordIds.has(String(recordId))
    ? <Link to={`/patients/${patientId}/records/${recordId}`} className={className}>{children}</Link>
    : <span className={className}>{children}</span>;
}

export default function ClinicalQueryPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { patients, getPatientRecords } = usePatient();
  const patient = patients.find(item => String(item.id) === id);
  const records = patient ? getPatientRecords(patient.id) : [];
  const yearOptions = [...new Set([...years, ...records.map(record => record.doc_date?.slice(0, 4)).filter(Boolean)])].sort();
  const selectedRecordId = searchParams.get('record');
  const selectedRecord = records.find(record => String(record.id) === selectedRecordId);
  const recordIds = new Set(records.map(record => String(record.id)));
  const examples = patient ? getSyntheticExamples(patient, records) : [];
  const [queryText, setQueryText] = useState(searchParams.get('q') || '');
  const [fromYear, setFromYear] = useState('');
  const [toYear, setToYear] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeSource, setActiveSource] = useState(null);
  const requestRef = useRef(null);
  const answerRef = useRef(null);
  const evidenceMotion = useRef(null);

  useEffect(() => () => {
    const request = requestRef.current;
    requestRef.current = null;
    request?.abort();
    evidenceMotion.current?.cancel();
  }, []);

  if (!patient) {
    return (
      <div className="pdf-page-container">
        <h1 className="pdf-page-heading">Patient unavailable</h1>
        <Link to="/patients">Return to the patient directory</Link>
      </div>
    );
  }

  async function runQuery(input, startYear = fromYear, endYear = toYear) {
    const question = input.trim();
    if (!question || loading) return;

    setActiveSource(null);
    setResult(null);
    setError('');
    if (startYear && endYear && startYear > endYear) {
      setError('Choose an end year on or after the start year.');
      return;
    }
    if (refusalPatterns.some(pattern => pattern.test(question))) {
      setResult({
        refused: true,
        question,
        answer: "Ask about findings documented in this patient's history. MediQuery cannot provide diagnoses, prescriptions, treatment recommendations, or prognoses."
      });
      return;
    }

    const local = searchPresentationRecords(records, question, {
      from: startYear, to: endYear, recordId: selectedRecordId, includeSamples: Boolean(selectedRecordId)
    });
    if (patient.localDemo || selectedRecordId) {
      setResult(local);
      return;
    }

    function searchOfflineChart() {
      const example = getSyntheticExampleResult(examples, question, startYear, endYear);
      if (example) return example;
      const matchingText = searchPresentationRecords(records, question, {
        from: startYear, to: endYear, includeSamples: true
      });
      return matchingText.found ? matchingText
        : searchSyntheticChart(records, question, startYear, endYear) ?? matchingText;
    }

    if (import.meta.env.VITE_PRESENTATION_FILE === 'true') {
      setResult(searchOfflineChart());
      return;
    }
    if (local.found) {
      setResult(searchOfflineChart());
      return;
    }

    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 7000);
    requestRef.current = request;
    setLoading(true);
    const showOfflineResult = () => {
      if (request.signal.aborted) return;
      setResult(searchOfflineChart());
    };
    try {
      const response = await fetch(`${apiBase}/patients/${patient.id}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: request.signal,
        body: JSON.stringify({
          question,
          from: startYear ? `${startYear}-01-01` : null,
          to: endYear ? `${endYear}-12-31` : null
        })
      });
      if (response.status === 401 || response.status === 403) {
        showOfflineResult();
        return;
      }
      if (!response.ok) throw new Error('Query failed');
      const data = await response.json();
      if (typeof data.answer !== 'string') throw new Error('Invalid query response');
      setResult({ ...data, question });
    } catch {
      if (requestRef.current === request) setResult(searchOfflineChart());
    } finally {
      clearTimeout(timeout);
      if (requestRef.current === request) setLoading(false);
    }
  }

  function showExample(question) {
    setActiveSource(null);
    setError('');
    setQueryText(question);
    if (fromYear && toYear && fromYear > toYear) {
      setResult(null);
      setError('Choose an end year on or after the start year.');
      return;
    }
    setResult(getSyntheticExampleResult(examples, question, fromYear, toYear));
  }

  function focusEvidence(index) {
    setActiveSource(index);
    const evidence = document.getElementById(`query-evidence-${index}`);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    evidence?.focus({ preventScroll: true });
    evidence?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'instant' : 'smooth' });
    evidenceMotion.current?.cancel();
    if (!reduceMotion && evidence) {
      evidenceMotion.current = evidence.animate(
        [{ backgroundColor: 'var(--brand-teal-light)' }, { backgroundColor: 'var(--white)' }],
        { duration: 500, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
    }
  }

  const citations = result?.citations ?? [];
  const excerpts = result?.excerpts ?? result?.verbatim ?? [];
  const patientPath = `/patients/${patient.id}`;
  const hasAnswer = result && !result.refused && result.found !== false;
  const mode = result?.localDemo ? 'Offline record search'
    : result?.example ? (result.offline ? 'Offline sample search' : 'Sample answer')
    : hasAnswer ? 'Live records' : '';

  return (
    <div className="pdf-page-container query-workspace">
      <header className="query-chart-header">
        <img className="query-hero-image" src={doctorPortrait} alt="" width="960" height="640" />
        <div className="query-hero-copy">
          <h1>Search patient history</h1>
          <p>Ask about past findings, results, or medications and review the records behind each answer.</p>
        </div>
        <div className="query-chart-identity">
          <span className="query-chart-icon"><History size={21} aria-hidden="true" /></span>
          <div>
            <strong>{patient.name}</strong>
            <span>{patient.date_span}</span>
          </div>
          <Link to={`${patientPath}/timeline`} aria-label={`View timeline for ${patient.name}`}><ArrowUpRight size={19} aria-hidden="true" /></Link>
        </div>
      </header>

      <section className="query-composer" aria-labelledby="query-heading">
        <form onSubmit={event => { event.preventDefault(); void runQuery(queryText); }}>
          <h2 id="query-heading"><label htmlFor="clinical-question">Question for this chart</label></h2>
          {selectedRecord && (
            <p className="presentation-scope">
              Searching {selectedRecord.title}. <Link to={`${patientPath}/query?q=${encodeURIComponent(queryText)}`}>Search whole chart</Link>
            </p>
          )}
          <div className="query-input-row">
            <div className="query-input-wrap">
              <Search size={20} aria-hidden="true" />
              <input id="clinical-question" placeholder="Ask about a documented finding" value={queryText}
                onChange={event => setQueryText(event.target.value)} />
            </div>
            <button type="submit" className="pdf-btn-ask" disabled={loading || !queryText.trim()}>
              {loading ? 'Searching…' : 'Search records'} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="query-tools">
            <div className="query-date-range">
              <CalendarDays size={16} aria-hidden="true" />
              <YearFilter label="From" value={fromYear} onChange={setFromYear} options={yearOptions} />
              <YearFilter label="To" value={toYear} onChange={setToYear} options={yearOptions} />
              {(fromYear || toYear) && <button type="button" className="query-text-action" disabled={loading}
                onClick={() => { setFromYear(''); setToYear(''); }}>Clear dates</button>}
            </div>
          </div>
        </form>
        {!selectedRecordId && examples.length > 0 && (
          <div className="query-suggestions" aria-label="Sample questions for this chart">
            <span>Sample questions</span>
            {examples.map(({ question }) => (
              <button
                key={question}
                type="button"
                className="pdf-suggested-chip"
                aria-pressed={result?.question === question && result?.example === true}
                onClick={() => showExample(question)}
                disabled={loading}
              >
                {question} <ArrowDownRight size={13} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="query-result-layout" aria-busy={loading}>
        <section className="query-result-panel query-answer-panel" aria-labelledby="answer-heading">
          <div className="query-panel-heading">
            <h2 id="answer-heading" ref={answerRef} tabIndex={-1}>Answer</h2>
            {mode && <span className="query-sample-label">{hasAnswer && <CircleCheck size={14} aria-hidden="true" />}{mode}</span>}
          </div>
          {loading && <div className="query-result-message" role="status">Searching this patient’s records…</div>}
          {error && <div className="query-result-message query-error" role="alert">{error}</div>}
          {result && (
            <div className="query-answer-content" key={result.question}>
              {result.question && <p className="query-answer-question">{result.question}</p>}
              <div className={`query-answer-reading ${!hasAnswer ? 'query-answer-reading-muted' : ''}`} role="status">
                {!hasAnswer && <CircleHelp size={19} aria-hidden="true" />}
                {result.measurement && hasAnswer ? (
                  <div className="query-measurement">
                    <div className="query-measurement-title"><Activity size={19} aria-hidden="true" /><strong>{result.measurement.label}</strong></div>
                    {excerpts.length === 1 ? (
                      <div className="query-measurement-single">
                        <strong>{excerpts[0].value}</strong>
                        <time dateTime={excerpts[0].date}>{excerpts[0].date}</time>
                        <button type="button" className="query-text-action" onClick={() => focusEvidence(0)}>View source</button>
                      </div>
                    ) : (
                      <table className="query-measurement-table">
                        <caption className="query-sr-only">Documented readings for {result.measurement.label}</caption>
                        <thead><tr><th>Date</th><th>Recorded value</th><th>Evidence</th></tr></thead>
                        <tbody>{excerpts.map((excerpt, index) => (
                          <tr key={excerpt.document_id}>
                            <td><time dateTime={excerpt.date}>{excerpt.date}</time></td><td>{excerpt.value}</td>
                            <td><button type="button" className="query-evidence-number" onClick={() => focusEvidence(index)} aria-label={`Go to source ${index + 1}`}>{index + 1}</button></td>
                          </tr>
                        ))}</tbody>
                      </table>
                    )}
                    {result.measurement.total > excerpts.length && <p className="query-measurement-note">Showing {excerpts.length} of {result.measurement.total} documented readings in scope.</p>}
                  </div>
                ) : result.localDemo && hasAnswer ? (
                  <ul className="query-findings" aria-label="Matching findings">
                    {excerpts.map((excerpt, index) => (
                      <li key={index}>
                        <button type="button" className="query-evidence-number" onClick={() => focusEvidence(index)} aria-label={`Go to source ${index + 1}`}>{index + 1}</button>
                        <p>{excerpt.text}</p>
                      </li>
                    ))}
                  </ul>
                ) : <p>{result.answer.split(/(\[\d+\]|\[\d+:\d+\])/g).map((part, index) => {
                  const citation = part.match(/^\[(\d+)(?::(\d+))?\]$/);
                  if (!citation) return part;
                  const source = citation[2]
                    ? excerpts.findIndex(item => String(item.document_id ?? item.docId) === citation[1] && String(item.page) === citation[2])
                    : result.example ? Number(citation[1]) - 1 : -1;
                  return source >= 0 && source < excerpts.length
                    ? <button key={index} type="button" className="query-inline-citation" onClick={() => focusEvidence(source)} aria-label={`Go to source ${source + 1}`}>{source + 1}</button>
                    : part;
                })}</p>}
              </div>
              {result.found === false && (fromYear || toYear) && (
                <button type="button" className="query-text-action query-retry" onClick={() => {
                  setFromYear('');
                  setToYear('');
                  setQueryText(result.question);
                  void runQuery(result.question, '', '');
                }}>Search all dates</button>
              )}
              {result.measurement && !selectedRecordId && (
                <div className="query-answer-followup">
                  <button type="button" className="query-text-action" onClick={() => {
                    const question = /\b(?:latest|most recent|last recorded)\b/i.test(result.question)
                      ? `How did ${result.measurement.label} change over time?`
                      : `What was the latest ${result.measurement.label}?`;
                    setQueryText(question);
                    void runQuery(question);
                  }}>
                    {/\b(?:latest|most recent|last recorded)\b/i.test(result.question) ? 'Compare readings over time' : 'Show latest reading'}
                  </button>
                </div>
              )}
              {citations.length > 0 && !result.localDemo && (
                <ol className="query-citation-list" aria-label="Cited documents">
                  {citations.map((citation, index) => (
                    <li key={index}>
                      <SourceLink source={citation} patientId={patient.id} recordIds={recordIds} className="query-citation">
                        <span>{index + 1}</span> {citation.filename} {citation.page ? `· p. ${citation.page}` : ''}
                      </SourceLink>
                    </li>
                  ))}
                </ol>
              )}
              {hasAnswer && (
                <button className="pdf-btn-download-report" onClick={() => downloadReportPDF({
                  patientDisplayId: patient.display_id,
                  queryText: result.question,
                  answer: result.answer,
                  citations: citations.map(citation => ({ ...citation, page: citation.page ?? 'N/A' })),
                  excerpts: excerpts.map(excerpt => ({ ...excerpt, page: excerpt.page ?? 'N/A' }))
                })}>
                  <Download size={15} aria-hidden="true" /> Download PDF
                </button>
              )}
            </div>
          )}
          {!result && !loading && !error && (
            <div className="query-result-message">
              <FileSearch size={24} aria-hidden="true" />
              <p>Run a search to see a summary and its citations here.</p>
            </div>
          )}
        </section>

        <section className="query-result-panel query-evidence-panel" aria-labelledby="evidence-heading">
          <div className="query-panel-heading">
            <h2 id="evidence-heading">Source evidence</h2>
            <span className="query-evidence-count"><FileText size={16} aria-hidden="true" />{excerpts.length ? `${excerpts.length} ${excerpts.length === 1 ? 'excerpt' : 'excerpts'}` : ''}</span>
          </div>
          {excerpts.length ? (
            <ul className="query-evidence-list">
              {excerpts.map((excerpt, index) => (
                <li key={index} id={`query-evidence-${index}`} tabIndex={-1} className={activeSource === index ? 'query-evidence-active' : undefined}>
                  <div className="query-evidence-meta">
                    <span className="query-evidence-number" aria-hidden="true">{index + 1}</span>
                    <div>
                      <SourceLink source={excerpt} patientId={patient.id} recordIds={recordIds} className="query-evidence-source">
                        {excerpt.filename || citations.find(item => item.document_id === excerpt.document_id)?.filename || excerpt.source || `Document ${excerpt.document_id ?? excerpt.docId ?? index + 1}`}
                      </SourceLink>
                      {(excerpt.date || excerpt.page) && <p>{[excerpt.date, excerpt.page && `Page ${excerpt.page}`].filter(Boolean).join(' · ')}</p>}
                    </div>
                  </div>
                  <blockquote>{excerpt.text || <>{excerpt.beforeText}<mark>{excerpt.highlightText}</mark>{excerpt.afterText}</>}</blockquote>
                  {activeSource === index && <button type="button" className="query-text-action" onClick={() => answerRef.current?.focus()}>Back to answer</button>}
                </li>
              ))}
            </ul>
          ) : (
            <div className="query-result-message">
              <FileText size={24} aria-hidden="true" />
              <p>When a search finds evidence, open a citation to jump to its excerpt.</p>
            </div>
          )}
        </section>
      </div>

      <p className="query-safety-note"><ShieldCheck size={17} aria-hidden="true" /> For historical record review. Verify excerpts before using a summary in clinical work.</p>
    </div>
  );
}
