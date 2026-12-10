const topics = [
  {
    question: /\b(?:kidneys?|renal|creatinine|egfr|nephrology)\b/i,
    excerpt: /\b(?:kidneys?|renal|creatinine|egfr|nephrology)\b/i
  },
  {
    question: /\b(?:hba1c|a1c|glucose|blood sugar)\b/i,
    excerpt: /\b(?:hba1c|a1c|glucose|blood sugar)\b/i
  },
  {
    question: /\b(?:medications?|medicines?|drugs?|prescriptions?|metformin)\b/i,
    excerpt: /^(?:(?:current |discharge )?medications?:|rx\s+\d+:)|\bmetformin\b/i
  }
];

export function searchSyntheticChart(records, question, fromYear, toYear) {
  const topic = topics.find(item => item.question.test(question));
  if (!topic) return null;

  const mentionedYears = [...new Set(question.match(/\b20\d{2}\b/g) ?? [])];
  const questionYear = mentionedYears.length === 1 ? mentionedYears[0] : null;
  const excerpts = [];

  for (const record of records) {
    if (!record.content?.split('\n', 1)[0].includes('(SYNTHETIC RECORD)')) continue;

    const year = record.doc_date.slice(0, 4);
    if ((questionYear && year !== questionYear) || (fromYear && year < fromYear) || (toYear && year > toYear)) continue;

    const text = record.content.split('\n').slice(1).map(line => line.trim()).find(line => topic.excerpt.test(line));
    if (!text) continue;

    const page = record.content.match(/\bPage:\s*(\d+)\b/i)?.[1];
    excerpts.push({
      document_id: record.id,
      filename: record.filename,
      date: record.display_date || record.doc_date,
      documentDate: record.doc_date,
      page: page ? Number(page) : record.page_count === 1 ? 1 : null,
      text
    });
  }

  const matches = excerpts.sort((a, b) => b.documentDate.localeCompare(a.documentDate)).slice(0, 4);
  return {
    example: true,
    offline: true,
    found: matches.length > 0,
    question,
    answer: matches.length
      ? `Found ${matches.length} matching ${matches.length === 1 ? 'document' : 'documents'} in this synthetic chart. Review the matching lines in Source evidence.`
      : 'No matching excerpts were found in this synthetic chart for the selected dates.',
    citations: matches,
    excerpts: matches
  };
}
