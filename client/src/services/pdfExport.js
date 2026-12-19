import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const VASTU_EXPLANATIONS = {
  Area: 'Perimeter-based Vastu area index with decimal ceiling normalization.',
  Dhanam: 'Wealth & prosperity index derived from Area (0 normalized to 1).',
  Runam: 'Obligation & debt index derived from Area (0 normalized to 1).',
  Vaaram: 'Weekday planetary alignment index (decimal ceiling & zero rule).',
  Tithi: 'Lunar day auspiciousness index (0 normalized to 1).',
  Nakshatram: 'Vedic lunar constellation index (1–27) associated with the dimensions.',
  Yoni: 'Directional orientation & energy flow index (0 normalized to 1).',
  Amsam: 'Auspicious division / planetary fraction index (0 normalized to 1).',
  Aaya: 'Gain & inflow index (decimal ceiling & zero rule).',
  Age: 'Ayushya / lifespan quotient derived from fractional portion × 120.',
};

function sanitizeFilename(name) {
  return String(name || 'kubera-report')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60) || 'kubera-report';
}

export function generateKuberaPdf(data, reportMeta = null) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const reportTitle = reportMeta?.reportName || 'Live Calculation Report';
  const generatedDate = reportMeta?.createdAt
    ? new Date(reportMeta.createdAt).toLocaleString()
    : new Date().toLocaleString();

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 950
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setFillColor(212, 175, 55); // Vastu Gold
  doc.rect(0, 29, pageWidth, 1.5, 'F');

  doc.setTextColor(245, 196, 81);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('KUBERA', margin, 14);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('VASTU CALCULATOR & TARABALAM REPORT', margin, 21);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(8.5);
  doc.text(`Generated: ${generatedDate}`, pageWidth - margin, 14, { align: 'right' });
  doc.text('Fixed-Unit Direct Calculation (V1 Engine)', pageWidth - margin, 21, {
    align: 'right',
  });

  let y = 38;

  // Report Name / Client Title
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Report: ${reportTitle}`, margin, y);
  y += 6;

  // Input Summary Box
  const inputs = data.inputs || {};
  const userNakName = data.tarabalam?.input_nakshatra_name || '';
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Length', 'Breadth', 'Height (Unused in V1)', 'User Nakshatra']],
    body: [
      [
        String(inputs.length ?? '—'),
        String(inputs.breadth ?? '—'),
        String(inputs.height ?? '—'),
        `${inputs.nakshatra ?? 1}${userNakName ? ` — ${userNakName}` : ''}`,
      ],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [248, 250, 252],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 9.5,
      fontStyle: 'bold',
      textColor: [15, 23, 42],
    },
    styles: { cellPadding: 3 },
  });

  y = doc.lastAutoTable.finalY + 8;

  // Core Calculation Results Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Vastu Calculation Results & Explanations', margin, y);
  y += 3;

  const detailsRows = (data.details || []).map((item) => {
    const finalDisplay =
      item.name === 'Nakshatram' && data.nakshatra_name
        ? `${item.final_result} — ${data.nakshatra_name}`
        : String(item.final_result);
    return [
      item.name === 'Age' ? 'Age (Ayushya)' : item.name,
      item.formula,
      String(item.raw_result),
      finalDisplay,
      VASTU_EXPLANATIONS[item.name] || item.extra_info || '—',
    ];
  });

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Metric', 'Formula', 'Raw', 'Final Result', 'Vastu Meaning']],
    body: detailsRows,
    theme: 'striped',
    headStyles: {
      fillColor: [180, 130, 10],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 28 },
      1: { cellWidth: 38 },
      2: { halign: 'right', cellWidth: 20 },
      3: { fontStyle: 'bold', halign: 'right', cellWidth: 28 },
      4: { cellWidth: contentWidth - 114 },
    },
    styles: { cellPadding: 2.5, overflow: 'linebreak' },
  });

  y = doc.lastAutoTable.finalY + 7;

  // Vaaram Note
  if (data.vaaram_note) {
    if (y > pageHeight - 35) {
      doc.addPage();
      y = 18;
    }
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(120, 80, 10);
    const noteLines = doc.splitTextToSize(`Note: ${data.vaaram_note}`, contentWidth);
    doc.text(noteLines, margin, y);
    y += noteLines.length * 4 + 4;
  }

  // Tarabalam Compatibility Section
  if (data.tarabalam) {
    if (y > pageHeight - 45) {
      doc.addPage();
      y = 18;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Nakshatra Tarabalam Compatibility', margin, y);
    y += 3;

    const tb = data.tarabalam;
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [['User Nakshatra', 'Calculated Nakshatram', 'Tara Count', 'Tara Name', 'Suitability']],
      body: [
        [
          `${tb.input_nakshatra} — ${tb.input_nakshatra_name}`,
          `${tb.target_nakshatra} — ${tb.target_nakshatra_name}`,
          String(tb.tara_count),
          `Tara ${tb.tara_number} — ${tb.tara_name}`,
          tb.suitable ? 'SUITABLE' : 'NOT SUITABLE',
        ],
      ],
      theme: 'grid',
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [248, 250, 252],
        fontSize: 8.5,
      },
      bodyStyles: {
        fontSize: 8.5,
        fontStyle: 'bold',
      },
      styles: { cellPadding: 2.8 },
    });

    y = doc.lastAutoTable.finalY + 8;
  }

  // Recommended Dimensions Table
  if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
    if (y > pageHeight - 50) {
      doc.addPage();
      y = 18;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `Recommended Dimensions (Top ${data.recommendations.length}, 0.1 Step)`,
      margin,
      y
    );
    y += 3;

    const recRows = data.recommendations.map((r, idx) => [
      String(idx + 1),
      String(r.length),
      String(r.breadth),
      String(r.area),
      `${r.nakshatram} — ${r.nakshatra_name}`,
      `Tara ${r.tara_number} — ${r.tara_name}`,
      String(r.aaya),
      String(r.dhanam),
      String(r.runam),
    ]);

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [['#', 'Length', 'Breadth', 'Area', 'Target Nakshatram', 'Tarabalam', 'Aaya', 'Dhanam', 'Runam']],
      body: recRows,
      theme: 'striped',
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [245, 196, 81],
        fontSize: 8,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [30, 41, 59],
      },
      styles: { cellPadding: 2.2 },
    });
  }

  // Footer with Page Numbers on all pages
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('KUBERA — Vastu Calculation Report', margin, pageHeight - 7);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 7, {
      align: 'right',
    });
  }

  const filename = `${sanitizeFilename(reportTitle)}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
  return filename;
}
