// Only match explicitly labeled measurements. Narrative mentions can describe
// an earlier test or a treatment target and are not new observations.
const metrics = [
  { term: 'hba1c', label: 'HbA1c', pattern: /^(?:hb\s*a1c|a1c|hemoglobin a1c)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*%/i, unit: '%' },
  { term: 'creatinine', label: 'Creatinine', pattern: /^(?:serum\s+)?creatinine\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(?:mg\/dL)\b/i, unit: ' mg/dL' },
  { term: 'ldl', label: 'LDL cholesterol', pattern: /^ldl(?: cholesterol)?(?:\s*\(calc\))?\s*[:=]?\s*(\d+(?:\.\d+)?)\s*mg\/dL\b/i, unit: ' mg/dL' },
  { term: 'bloodpressure', label: 'Blood pressure', pattern: /^(?:blood pressure|bp)\s*[:=]?\s*(\d{2,3}\s*\/\s*\d{2,3})\s*mmHg\b/i, unit: ' mmHg' }
];

export function extractChartMeasurements(records, words, question, latest) {
  const metric = metrics.find(({ term }) => words.has(term));
  if (!metric || words.size !== 1) return null;

  const observations = [];
  for (const record of records) {
    const lines = record.content.split(/\r?\n/).map(line => line.trim());
    const explicitA1cTest = metric.term === 'hba1c' && lines.some(line => /^TEST:.*\b(?:HbA1c|hemoglobin A1c)\b/i.test(line));
    const matches = new Map();
    for (const line of lines) {
      for (const segment of line.split('|').map(part => part.trim())) {
        const match = segment.match(metric.pattern)
          ?? (explicitA1cTest ? segment.match(/^RESULT\s*[:=]\s*(\d+(?:\.\d+)?)\s*%/i) : null);
        if (match && !matches.has(match[1])) matches.set(match[1], line);
      }
    }
    // With conflicting values in one document, only the original text is safe to surface.
    if (matches.size !== 1) continue;
    const [[raw, text]] = matches;
    observations.push({
      document_id: record.id,
      filename: record.filename,
      page: record.localDemo || record.page_count === 1 ? 1 : undefined,
      date: record.doc_date,
      text,
      value: raw.replace(/\s*\/\s*/, '/') + metric.unit
    });
  }

  if (!observations.length) return null;
  observations.sort((a, b) => a.date.localeCompare(b.date));
  const evidence = latest
    ? observations.filter(source => source.date === observations.at(-1).date)
    : observations.slice(-8);
  return {
    localDemo: true,
    found: true,
    question,
    answer: evidence.map((source, index) => `${source.date}: ${metric.label} ${source.value} [${index + 1}]`).join('\n'),
    measurement: { label: metric.label, total: observations.length },
    citations: evidence,
    excerpts: evidence
  };
}
