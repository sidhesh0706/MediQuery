function escapePdf(str) {
  return (str || '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text, maxChars = 74) {
  if (!text) return [];
  const words = text.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) {
      cur = (cur + ' ' + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function downloadReportPDF({ patientDisplayId, queryText, answer, citations, excerpts }) {
  const pages = [];
  let curOps = [];
  let curY = 745;
  const leftX = 45;
  const contentW = 522;
  const bottomMargin = 60;

  function newPage() {
    if (curOps.length > 0) {
      pages.push(curOps.join('\n'));
      curOps = [];
    }
    curY = 745;
  }

  function ensureSpace(needed) {
    if (curY - needed < bottomMargin) {
      newPage();
      curOps.push(`0.9 0.92 0.95 RG 1 w ${leftX} 755 ${contentW} 0.5 re S`);
      curOps.push(`BT /F1 8.5 Tf 0.4 0.45 0.55 rg 1 0 0 1 ${leftX} 760 Tm (MediQuery Clinical History Report — ${escapePdf(patientDisplayId)} (Continued)) Tj ET`);
      curY = 735;
    }
  }

  // Header Banner
  curOps.push(`0.008 0.518 0.780 rg ${leftX} 752 ${contentW} 4 re f`);
  curY -= 22;

  curOps.push(`BT /F2 15 Tf 0.06 0.09 0.16 rg 1 0 0 1 ${leftX} ${curY} Tm (MEDIQUERY CLINICAL HISTORY REPORT) Tj ET`);
  curY -= 14;
  curOps.push(`BT /F1 8.5 Tf 0.39 0.45 0.55 rg 1 0 0 1 ${leftX} ${curY} Tm (Clinical History Intelligence & Retrieval Assistant — Synthetic Patient Record) Tj ET`);
  curY -= 22;

  // Metadata Card
  curOps.push(`0.97 0.98 0.99 rg 0.89 0.91 0.94 RG 1 w ${leftX} ${curY - 18} ${contentW} 26 re B`);
  curOps.push(`BT /F2 8.5 Tf 0.12 0.16 0.23 rg 1 0 0 1 ${leftX + 12} ${curY - 2} Tm (Patient ID: ) Tj /F1 8.5 Tf (${escapePdf(patientDisplayId)}) Tj ET`);
  curOps.push(`BT /F2 8.5 Tf 0.12 0.16 0.23 rg 1 0 0 1 ${leftX + 180} ${curY - 2} Tm (Report Date: ) Tj /F1 8.5 Tf (${new Date().toISOString().slice(0, 10)}) Tj ET`);
  curOps.push(`BT /F2 8.5 Tf 0.12 0.16 0.23 rg 1 0 0 1 ${leftX + 350} ${curY - 2} Tm (Scope: ) Tj /F1 8.5 Tf (Documented History Only) Tj ET`);
  curY -= 32;

  // Disclaimer Box
  curOps.push(`0.996 0.949 0.949 rg 0.988 0.647 0.647 RG 1 w ${leftX} ${curY - 24} ${contentW} 32 re B`);
  curOps.push(`BT /F2 8.5 Tf 0.75 0.12 0.12 rg 1 0 0 1 ${leftX + 12} ${curY - 7} Tm (DISCLAIMER: Assistive clinical retrieval tool only. Not a clinical advisor.) Tj ET`);
  curOps.push(`BT /F1 8 Tf 0.6 0.15 0.15 rg 1 0 0 1 ${leftX + 12} ${curY - 19} Tm (Does not diagnose, prescribe, adjust dosage, or formulate treatment recommendations. Synthetic records only.) Tj ET`);
  curY -= 38;

  // Clinical Query
  ensureSpace(45);
  curOps.push(`BT /F2 9.5 Tf 0.12 0.16 0.23 rg 1 0 0 1 ${leftX} ${curY} Tm (CLINICAL QUERY:) Tj ET`);
  curY -= 14;
  curOps.push(`0.96 0.97 0.98 rg 0.88 0.90 0.93 RG 0.5 w ${leftX} ${curY - 12} ${contentW} 20 re B`);
  curOps.push(`BT /F3 9 Tf 0.06 0.09 0.16 rg 1 0 0 1 ${leftX + 10} ${curY + 1} Tm ("${escapePdf(queryText)}") Tj ET`);
  curY -= 26;

  // Grounded Summary
  const answerLines = wrapText(answer, 74);
  const cardH = (answerLines.length * 13) + 24;
  ensureSpace(cardH + 15);
  curOps.push(`0.94 0.97 1.0 rg 0.73 0.90 0.99 RG 1 w ${leftX} ${curY - cardH + 10} ${contentW} ${cardH} re B`);
  curOps.push(`BT /F2 8.5 Tf 0.11 0.31 0.85 rg 1 0 0 1 ${leftX + 12} ${curY - 2} Tm (AI-GENERATED GROUNDED SUMMARY) Tj ET`);
  let textY = curY - 17;
  for (const line of answerLines) {
    curOps.push(`BT /F1 9 Tf 0.12 0.23 0.54 rg 1 0 0 1 ${leftX + 12} ${textY} Tm (${escapePdf(line)}) Tj ET`);
    textY -= 13;
  }
  curY -= (cardH + 10);

  // Cited Sources
  if (citations && citations.length > 0) {
    ensureSpace(30 + (citations.length * 14));
    curOps.push(`BT /F2 9.5 Tf 0.12 0.16 0.23 rg 1 0 0 1 ${leftX} ${curY} Tm (CITED EVIDENCE SOURCES:) Tj ET`);
    curY -= 14;
    citations.forEach((c, idx) => {
      const citeStr = `${idx + 1}. [Doc #${c.document_id}] ${c.filename}  |  Page ${c.page}  (${c.date || 'N/A'})`;
      curOps.push(`BT /F2 8.5 Tf 0.01 0.41 0.65 rg 1 0 0 1 ${leftX + 12} ${curY} Tm (${escapePdf(citeStr)}) Tj ET`);
      curY -= 13;
    });
    curY -= 8;
  }

  // Verbatim Excerpts
  if (excerpts && excerpts.length > 0) {
    ensureSpace(30);
    curOps.push(`BT /F2 9.5 Tf 0.12 0.16 0.23 rg 1 0 0 1 ${leftX} ${curY} Tm (VERBATIM RETRIEVED SOURCE EXCERPTS:) Tj ET`);
    curY -= 16;

    excerpts.forEach((ex) => {
      const headerLine = `Source Record #${ex.document_id}: ${ex.filename || 'Document'} — Page ${ex.page} (${ex.date || 'N/A'})`;
      const bodyLines = wrapText(ex.text, 78);
      const boxH = (bodyLines.length * 12) + 22;

      ensureSpace(boxH + 12);
      curOps.push(`0.98 0.99 1.0 rg 0.88 0.91 0.95 RG 0.5 w ${leftX} ${curY - boxH + 8} ${contentW} ${boxH} re B`);
      curOps.push(`BT /F2 8.5 Tf 0.01 0.41 0.65 rg 1 0 0 1 ${leftX + 10} ${curY - 3} Tm (${escapePdf(headerLine)}) Tj ET`);

      let exY = curY - 17;
      for (const line of bodyLines) {
        curOps.push(`BT /F1 8.5 Tf 0.2 0.25 0.33 rg 1 0 0 1 ${leftX + 10} ${exY} Tm (${escapePdf(line)}) Tj ET`);
        exY -= 12;
      }
      curY -= (boxH + 8);
    });
  }

  pages.push(curOps.join('\n'));

  // Assemble PDF document
  let objects = [];
  let byteOffset = 0;
  let offsets = [];

  function addObj(content) {
    const num = objects.length + 1;
    offsets.push(byteOffset);
    const str = `${num} 0 obj\n${content}\nendobj\n`;
    objects.push(str);
    byteOffset += new TextEncoder().encode(str).length;
    return num;
  }

  const header = '%PDF-1.4\n';
  byteOffset += new TextEncoder().encode(header).length;

  addObj('<< /Type /Catalog /Pages 2 0 R >>');

  const pageObjNums = [];
  const contentObjNums = [];
  let nextObj = 6;
  for (let i = 0; i < pages.length; i++) {
    pageObjNums.push(nextObj++);
    contentObjNums.push(nextObj++);
  }

  const kidsStr = pageObjNums.map(n => `${n} 0 R`).join(' ');
  addObj(`<< /Type /Pages /Kids [ ${kidsStr} ] /Count ${pages.length} >>`);

  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>');

  for (let i = 0; i < pages.length; i++) {
    const pageNum = pageObjNums[i];
    const contentNum = contentObjNums[i];
    let pageContent = pages[i];

    const footerText = `MediQuery Assistive Clinical History Retrieval — Page ${i + 1} of ${pages.length}`;
    pageContent += `\nBT /F1 8 Tf 0.5 0.55 0.65 rg 1 0 0 1 ${leftX} 35 Tm (${escapePdf(footerText)}) Tj ET`;

    addObj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentNum} 0 R >>`);

    const streamLen = new TextEncoder().encode(pageContent).length;
    addObj(`<< /Length ${streamLen} >>\nstream\n${pageContent}\nendstream`);
  }

  const startXref = byteOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    xref += (off + new TextEncoder().encode(header).length).toString().padStart(10, '0') + ' 00000 n \n';
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;
  const fullPdf = header + objects.join('') + xref + trailer;

  const blob = new Blob([fullPdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mediquery_report_${patientDisplayId}_${Date.now()}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
