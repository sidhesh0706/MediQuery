const PDFDocument = require('pdfkit');

function generateQueryReportPDF({ patientDisplayId, queryText, answer, citations, excerpts, userName }, res) {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=mediquery_report_${patientDisplayId}_${Date.now()}.pdf`
  );

  doc.pipe(res);

  // Header Banner
  doc.fontSize(20).fillColor('#0f172a').text('MediQuery Clinical History Report', { align: 'center' });
  doc.fontSize(10).fillColor('#64748b').text('Clinical History Intelligence & Retrieval Assistant (Synthetic Data)', { align: 'center' });
  doc.moveDown(0.5);

  // Disclaimer Box
  doc.rect(40, doc.y, 515, 36).fillAndStroke('#fef2f2', '#f87171');
  doc.fillColor('#991b1b').fontSize(8.5).text(
    'DISCLAIMER: Assistive retrieval tool only. Not a clinical advisor. Does not diagnose, prescribe, or provide prognosis.',
    45, doc.y - 28, { width: 505, align: 'center' }
  );
  doc.moveDown(1.5);

  // Metadata Table
  const metaY = doc.y;
  doc.fillColor('#334155').fontSize(10);
  doc.text(`Patient ID: ${patientDisplayId}`, 40, metaY);
  doc.text(`Requested By: ${userName || 'Doctor'}`, 220, metaY);
  doc.text(`Generated At: ${new Date().toISOString().slice(0, 19).replace('T', ' ')}`, 400, metaY);
  doc.moveDown(1.2);

  // Query Section
  doc.fontSize(12).fillColor('#1e293b').text('Natural Language Query:', { underline: true });
  doc.fontSize(10).fillColor('#0f172a').text(`"${queryText}"`, { indent: 10 });
  doc.moveDown(1);

  // AI Summary Section
  doc.fontSize(12).fillColor('#1e293b').text('AI-Generated Grounded Summary (Citations Included):', { underline: true });
  doc.fontSize(10).fillColor('#1e40af').text(answer || 'No answer generated.', { indent: 10, lineGap: 3 });
  doc.moveDown(1);

  // Citations Section
  if (citations && citations.length > 0) {
    doc.fontSize(12).fillColor('#1e293b').text('Cited Evidence Sources:', { underline: true });
    doc.fontSize(9).fillColor('#334155');
    citations.forEach((c, idx) => {
      doc.text(
        `${idx + 1}. [Doc ${c.document_id}] ${c.filename || 'Document'} | Date: ${c.date || 'N/A'} | Page: ${c.page}`,
        { indent: 10 }
      );
    });
    doc.moveDown(1);
  }

  // Verbatim Excerpts Section
  if (excerpts && excerpts.length > 0) {
    doc.fontSize(12).fillColor('#1e293b').text('Verbatim Retrieved Source Records:', { underline: true });
    doc.moveDown(0.5);
    excerpts.forEach((ex, idx) => {
      doc.fontSize(9).fillColor('#0369a1').text(`Excerpt #${idx + 1} — Doc ID: ${ex.document_id}, Page: ${ex.page}, Date: ${ex.date || 'N/A'}`);
      doc.fontSize(8.5).fillColor('#334155').text(ex.text, { indent: 15, lineGap: 2 });
      doc.moveDown(0.5);
    });
  }

  doc.end();
}

module.exports = { generateQueryReportPDF };
