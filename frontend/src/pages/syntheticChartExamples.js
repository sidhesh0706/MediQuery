const examplesByPatient = {
  'P-0042': [
    {
      question: 'How did creatinine change in early 2022?',
      answer: 'The January 15 panel recorded serum creatinine of 2.1 mg/dL [1]. The March 20 follow-up recorded 1.2 mg/dL [2].',
      sources: [[101, 'Serum creatinine: 2.1 mg/dL'], [104, '1.2 mg/dL    0.70']]
    },
    {
      question: 'How did HbA1c change across the recorded labs?',
      answer: 'HbA1c was 8.4% in March 2021 [1], 7.1% in February 2022 [2], and 6.8% in January 2023 [3].',
      sources: [[3, 'Result: 8.4 %'], [2, 'HbA1c                     7.1 %'], [9, 'HbA1c: 6.8 %']]
    },
    {
      question: 'What medications were documented at the June 2023 visit?',
      answer: 'The June 2023 wellness note lists metformin, lisinopril, and atorvastatin [1].',
      sources: [[10, 'MEDICATIONS: Metformin']]
    },
    {
      question: 'How did LDL change between the 2022 and 2023 panels?',
      answer: 'LDL was 141 mg/dL in February 2022 [1] and 90 mg/dL in January 2023 [2].',
      sources: [[2, 'LDL Cholesterol (calc)'], [9, 'LDL: 90 mg/dL']]
    },
    {
      question: 'What blood pressure was recorded at the June 2023 visit?',
      answer: 'The June 18, 2023 wellness note recorded blood pressure of 122/76 mmHg [1].',
      sources: [[10, 'BP: 122/76 mmHg']]
    }
  ],
  'P-0043': [
    {
      question: 'What did the lumbar MRI show?',
      answer: 'The May 2022 MRI described a 3 mm right paracentral protrusion at L4–L5, with mild abutment of the descending right L5 nerve root [1].',
      sources: [[13, '3 mm right paracentral protrusion']]
    },
    {
      question: 'What symptoms were recorded at the initial spine visit?',
      answer: 'The May 2022 orthopedic note documented four months of low back pain radiating into the right posterolateral thigh [1].',
      sources: [[14, 'Low back pain radiating into right posterolateral thigh']]
    },
    {
      question: 'What was documented at physical therapy discharge?',
      answer: 'The discharge note records 12 sessions, including core stabilization and extension retraining, followed by a home exercise program four times a week [1].',
      sources: [[16, '12 sessions completed']]
    },
    {
      question: 'What kidney lab results were recorded in April 2023?',
      answer: 'The April 2 panel recorded creatinine of 0.88 mg/dL and eGFR of 92 mL/min [1].',
      sources: [[17, 'Creatinine: 0.88 mg/dL']]
    },
    {
      question: 'What did the 18-month spine follow-up report?',
      answer: 'The October 2023 note documented that the lumbar radicular symptoms had resolved and meloxicam had been discontinued [1].',
      sources: [[18, 'Lumbar radicular symptoms completely resolved']]
    }
  ],
  'P-0044': [
    {
      question: 'How did spirometry change between the 2021 and 2022 visits?',
      answer: 'The June 2021 assessment recorded an FEV1/FVC ratio of 0.65 [1]. The September 2022 review recorded a ratio of 0.78 [2].',
      sources: [[19, 'FEV1/FVC: 0.65'], [22, 'FEV1/FVC: 0.78']]
    },
    {
      question: 'Which allergens were flagged on the July 2021 IgE panel?',
      answer: 'The panel recorded Class 4 sensitization to Timothy grass and Class 3 sensitization to dust mite. Total serum IgE was 320 kU/L [1].',
      sources: [[21, 'Total Serum IgE: 320 kU/L']]
    },
    {
      question: 'Which inhalers were documented in June 2021?',
      answer: 'The June 2021 prescription lists fluticasone/salmeterol and an albuterol HFA inhaler [1].',
      sources: [[20, 'Rx 1: Fluticasone/Salmeterol\nRx 2: Albuterol Sulfate']]
    },
    {
      question: 'How often was the rescue inhaler used at the 2022 review?',
      answer: 'The September 2022 review recorded albuterol rescue use less than once a month [1].',
      sources: [[22, 'Albuterol rescue usage < 1x/month']]
    },
    {
      question: 'What antibiotic was recorded at the March 2023 sinus visit?',
      answer: 'The March 2023 discharge note records a seven-day course of Augmentin [1].',
      sources: [[23, 'Prescribed Augmentin']]
    }
  ]
};

const normalizeQuestion = text => text.trim().replace(/\s+/g, ' ').replace(/\?$/, '').toLowerCase();

export function getSyntheticExamples(patient, records) {
  const examples = examplesByPatient[patient.display_id] ?? [];
  return examples.flatMap(example => {
    const excerpts = [];
    for (const [recordId, markers] of example.sources) {
      const record = records.find(item => item.id === recordId);
      const lines = record?.content?.split('\n');
      const legacyFixture = patient.display_id === 'P-0042' && recordId === 104
        && lines?.some(line => line.startsWith('Patient: P-0042 | Date of Service: 20 Mar 2022 |'));
      if (!lines?.[0]?.includes('(SYNTHETIC RECORD)') && !legacyFixture) return [];
      const quotedLines = markers.split('\n').map(marker =>
        lines.find(line => line.toLowerCase().includes(marker.toLowerCase()))?.trim()
      );
      if (quotedLines.some(line => !line)) return [];

      const page = record.content.match(/\bPage:\s*(\d+)\b/i)?.[1];
      excerpts.push({
        document_id: record.id,
        filename: record.filename,
        date: record.display_date || record.doc_date,
        year: record.doc_date.slice(0, 4),
        page: page ? Number(page) : record.page_count === 1 ? 1 : null,
        text: quotedLines.join('\n')
      });
    }
    return [{ ...example, excerpts }];
  });
}

export function getSyntheticExampleResult(examples, question, fromYear, toYear) {
  const example = examples.find(item => normalizeQuestion(item.question) === normalizeQuestion(question));
  if (!example) return null;

  const outsideRange = example.excerpts.some(({ year }) =>
    (fromYear && year < fromYear) || (toYear && year > toYear)
  );
  const excerpts = outsideRange ? [] : example.excerpts;
  return {
    example: true,
    found: !outsideRange,
    question: example.question,
    answer: outsideRange
      ? 'The selected dates exclude records needed for this example. Widen the date range to show the cited answer.'
      : example.answer,
    excerpts,
    citations: excerpts
  };
}
