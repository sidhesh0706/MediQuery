import { extractChartMeasurements } from './chartMeasurements.js';

export const demoRecordTitle = 'Follow-up lab panel';
export const demoRecordText = [
  'Serum creatinine: 1.18 mg/dL.',
  'HbA1c: 6.4%.',
  'Blood pressure: 124/78 mmHg.'
].join('\n');
export const demoQuestion = 'What was the HbA1c?';
export const maxRecordBytes = 32 * 1024;

const ignoredWords = new Set(
  'a an and are about at by did do does for from had has have how in is it me of on or patient please record recorded records report say show tell the this to was were what when where which with level levels reading readings result results value values finding findings latest most recent last change changed trend over time between across compare'.split(' ')
);

function keywords(text) {
  const normalized = text.toLowerCase()
    .replace(/\b(?:hb[\s-]*a1c|a1c|hemoglobin a1c|hba 1c)\b/g, 'hba1c')
    .replace(/\b(?:blood pressure|bp)\b/g, 'bloodpressure')
    .replace(/\b(?:ldl cholesterol|ldl)\b/g, 'ldl')
    .replace(/\b(?:serum creatinine|creatinine)\b/g, 'creatinine')
    .replace(/\b(?:blood sugar|blood glucose|glucose)\b/g, 'glucose');
  return new Set((normalized.match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter(word => !ignoredWords.has(word)));
}

export function isRecordInRange(record, from, to) {
  const year = record.doc_date.slice(0, 4);
  return (!from || year >= from) && (!to || year <= to);
}

export function searchPresentationRecords(records, question, { from, to, recordId, includeSamples = false } = {}) {
  const queryWords = keywords(question);
  const requestedYears = [...queryWords].filter(word => /^20\d{2}$/.test(word));
  requestedYears.forEach(year => queryWords.delete(year));
  const latest = /\b(?:latest|most recent|last recorded)\b/i.test(question);
  const overview = recordId && /^(?:what (?:does|did) this record (?:say|show)|summarize this record)[?.!]?$/i.test(question.trim());
  const eligibleRecords = records.filter(record => {
    const searchableSample = includeSamples && (!record.status || record.status === 'Indexed');
    return (record.localDemo || searchableSample) && record.content?.trim() && record.doc_date
      && (!recordId || String(record.id) === recordId)
      && isRecordInRange(record, from, to)
      && (!requestedYears.length || requestedYears.includes(record.doc_date.slice(0, 4)));
  });
  const measurements = extractChartMeasurements(eligibleRecords, queryWords, question, latest);
  if (measurements) return measurements;

  const hits = [];
  for (const record of eligibleRecords) {
    const excerpts = record.content.split('\n').map(line => line.trim())
      .filter(line => line && !/^(?:patient(?:\s+id)?|date|page)\s*:/i.test(line) && !/^[-=]{3,}$/.test(line))
      .map(line => {
        const words = keywords(line);
        const score = [...queryWords].filter(word => words.has(word)).length;
        return { line, score };
      })
      .filter(hit => overview || (queryWords.size > 0 && hit.score === queryWords.size))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
    if (!excerpts.length) continue;

    hits.push({
      document_id: record.id,
      filename: record.filename,
      page: record.localDemo || record.page_count === 1 ? 1 : undefined,
      date: record.doc_date,
      text: excerpts.map(hit => hit.line).join('\n'),
      score: excerpts[0].score
    });
  }

  hits.sort((a, b) => b.score - a.score || b.date.localeCompare(a.date));
  const evidence = latest
    ? hits.sort((a, b) => b.date.localeCompare(a.date) || b.score - a.score).slice(0, 1)
    : hits.slice(0, 3);
  return {
    localDemo: true,
    found: evidence.length > 0,
    question,
    answer: evidence.length
      ? evidence.map((source, index) => `[${index + 1}] ${source.text}`).join('\n\n')
      : 'No matching text in the selected synthetic records. Try a term that appears in the record or widen the date range.',
    citations: evidence,
    excerpts: evidence
  };
}
