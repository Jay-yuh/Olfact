import { jsPDF } from 'jspdf';
import type { EvaluationTest, Fragrance } from '../types';

export interface JournalPDFOptions {
  mode?: 'all' | 'single';
  fragrance?: Fragrance;
}

/**
 * Generates and downloads a dedicated, formatted scent journal PDF.
 * Supports both Full Journal ("all") and Single Fragrance ("single") reports,
 * showing clean aligned perception metrics, single rating line per test,
 * tags, Home fields/checkpoints, and personal reviews.
 */
export function generateJournalPDF(
  tests: EvaluationTest[],
  options?: JournalPDFOptions
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const isSingle = options?.mode === 'single';
  const orderedTests = isSingle
    ? [...tests].sort((a, b) => {
        if (a.testNumber !== b.testNumber) return a.testNumber - b.testNumber;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      })
    : tests;

  const fragranceMeta = options?.fragrance;
  const singleName = fragranceMeta?.name || orderedTests[0]?.fragranceName || 'Fragrance Report';
  const singleBrand = fragranceMeta?.brand || orderedTests[0]?.brand;
  const singleConcentration = fragranceMeta?.concentration || orderedTests[0]?.concentration;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = margin;

  const runningHeaderTitle = isSingle
    ? `OLFACT — ${singleName.toUpperCase()}`
    : 'OLFACT — PERSONAL SCENT JOURNAL';

  const checkPageBreak = (neededHeight: number) => {
    if (cursorY + neededHeight > pageHeight - margin - 6) {
      doc.addPage();
      cursorY = margin + 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(140, 130, 135);
      doc.text(runningHeaderTitle, margin, margin);
      doc.setDrawColor(220, 210, 215);
      doc.line(margin, margin + 2, pageWidth - margin, margin + 2);
    }
  };

  const dateStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  // 1. Cover / Top Header
  const headerHeight = isSingle && (singleBrand || singleConcentration) ? 43 : 38;
  doc.setFillColor(15, 11, 13); // Deep warm obsidian
  doc.rect(0, 0, pageWidth, headerHeight, 'F');

  // Oxblood decorative accent stripe
  doc.setFillColor(112, 2, 15);
  doc.rect(0, headerHeight, pageWidth, 2.5, 'F');

  if (isSingle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 222, 226);
    doc.text('OLFACT — SINGLE FRAGRANCE REPORT', margin, 12);

    doc.setFont('times', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(255, 247, 248);
    doc.text(singleName, margin, 21);

    const subMeta = [singleBrand, singleConcentration].filter(Boolean).join(' · ');
    if (subMeta) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(225, 205, 210);
      doc.text(subMeta, margin, 28);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(184, 165, 169);
    const summaryY = subMeta ? 35 : 29;
    doc.text(
      `${orderedTests.length} Test${orderedTests.length !== 1 ? 's' : ''} Recorded  ·  Generated: ${dateStr}`,
      margin,
      summaryY
    );
  } else {
    doc.setFont('times', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 247, 248);
    doc.text('Olfact', margin, 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(255, 222, 226);
    doc.text('PERSONAL SCENT JOURNAL & WEAR ARCHIVE', margin, 25);

    doc.setFontSize(8);
    doc.setTextColor(184, 165, 169);
    doc.text(
      `Generated: ${dateStr}  ·  ${orderedTests.length} Impression${orderedTests.length !== 1 ? 's' : ''} Captured`,
      margin,
      32
    );
  }

  cursorY = headerHeight + 10;

  // 2. Empty State
  if (orderedTests.length === 0) {
    doc.setFont('times', 'italic');
    doc.setFontSize(14);
    doc.setTextColor(100, 90, 95);
    doc.text('No fragrance evaluations recorded in your journal yet.', margin, cursorY + 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(140, 130, 135);
    doc.text(
      'Start a new shop blotter test or track dry-down at home in Olfact to populate this printable archive.',
      margin,
      cursorY + 20
    );

    doc.save(`olfact-journal-${new Date().toISOString().slice(0, 10)}.pdf`);
    return;
  }

  // 3. Render Tests
  const innerLeft = margin + 7;
  const innerWidth = contentWidth - 13;
  const col1X = innerLeft;
  const col2X = innerLeft + innerWidth / 2;

  orderedTests.forEach((test) => {
    const modeLabel = test.mode === 'shop' ? 'Shop Testing' : 'Home Testing';
    const hasHomeWear =
      test.mode === 'home' && Boolean(test.setting || test.longevityNotes);
    const homeDetails = [
      test.setting ? `Setting: ${test.setting}` : null,
      test.longevityNotes ? `Wear: ${test.longevityNotes}` : null,
    ].filter(Boolean);
    const homeWearLines =
      hasHomeWear && homeDetails.length > 0
        ? doc.splitTextToSize(homeDetails.join('  ·  '), innerWidth - 22)
        : [];

    const tagLines =
      test.tags && test.tags.length > 0
        ? doc.splitTextToSize(test.tags.join(', '), innerWidth - 14)
        : [];

    const validCheckpoints =
      test.mode === 'home' && test.checkpoints
        ? test.checkpoints.filter((cp) => cp.notes || cp.timeLabel)
        : [];
    const checkpointWrapped = validCheckpoints.map((cp) => {
      const label = cp.timestamp
        ? `${cp.timeLabel} (${cp.timestamp})`
        : cp.timeLabel;
      return doc.splitTextToSize(
        `• ${label}: ${cp.notes || '(no notes)'}`,
        innerWidth - 4
      ) as string[];
    });
    const checkpointLineCount = checkpointWrapped.reduce(
      (sum, lines) => sum + lines.length,
      0
    );

    const reviewLines = test.review?.trim()
      ? (doc.splitTextToSize(`"${test.review.trim()}"`, innerWidth) as string[])
      : [];

    // Calculate required height accurately
    // Header + metadata (13) + perceptions 2-row aligned block (13.5)
    let blockHeight = 6.5 + 5.5 + 5.5 + 14;
    if (homeWearLines.length > 0) blockHeight += homeWearLines.length * 4 + 2;
    if (tagLines.length > 0) blockHeight += tagLines.length * 4 + 2;
    if (checkpointLineCount > 0) blockHeight += 4.5 + checkpointLineCount * 3.8 + 1.5;
    if (reviewLines.length > 0) blockHeight += reviewLines.length * 4.2 + 3;
    blockHeight += 3;

    checkPageBreak(blockHeight + 5);

    // Entry Box Background
    doc.setFillColor(252, 250, 250);
    doc.setDrawColor(225, 218, 220);
    doc.roundedRect(margin, cursorY, contentWidth, blockHeight, 2.5, 2.5, 'FD');

    // Left oxblood accent bar
    doc.setFillColor(112, 2, 15);
    doc.roundedRect(margin, cursorY, 3, blockHeight, 1.5, 1.5, 'F');

    let currentY = cursorY + 6.5;

    // Card Title (left) + Single Rating Line (right)
    doc.setFont('times', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(26, 18, 20);
    const cardHeading = isSingle
      ? `Test #${test.testNumber} · ${modeLabel}`
      : test.fragranceName;
    doc.text(cardHeading, innerLeft, currentY);

    // Strictly ONE rating indicator per test
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    if (test.personalRating !== undefined && test.personalRating !== null) {
      doc.setTextColor(112, 2, 15);
      doc.text(
        `Rating: ${test.personalRating.toFixed(1)} / 5.0`,
        pageWidth - margin - 6,
        currentY,
        { align: 'right' }
      );
    } else {
      doc.setTextColor(130, 120, 124);
      doc.text('Rating: Unrated', pageWidth - margin - 6, currentY, {
        align: 'right',
      });
    }

    currentY += 5.5;

    // Metadata Subtitle
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(110, 98, 100);
    const metaParts = isSingle
      ? [
          `${test.date}${test.timeString ? ` at ${test.timeString}` : ''}`,
          test.concentration && test.concentration !== singleConcentration
            ? test.concentration
            : null,
        ].filter(Boolean)
      : [
          test.brand || null,
          test.concentration || null,
          `Test #${test.testNumber}`,
          modeLabel,
          `${test.date}${test.timeString ? ` (${test.timeString})` : ''}`,
        ].filter(Boolean);

    doc.text(metaParts.join('  ·  '), innerLeft, currentY);
    currentY += 5.5;

    // Perceptions (Cleanly aligned 2x2 grid)
    const formatScore = (val?: number) =>
      val !== undefined && val !== null ? `${val}/100` : 'Unrated';
    const intensityLabel =
      test.perceptions.intensity !== undefined && test.perceptions.intensity !== null
        ? test.perceptions.intensity > 70
          ? `Strong (${test.perceptions.intensity}/100)`
          : test.perceptions.intensity > 40
          ? `Moderate (${test.perceptions.intensity}/100)`
          : `Intimate (${test.perceptions.intensity}/100)`
        : 'Unrated';

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(70, 60, 64);
    doc.text('PERCEPTIONS', innerLeft, currentY);
    currentY += 4;

    const drawMetricCell = (x: number, y: number, label: string, value: string) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(80, 70, 74);
      doc.text(`${label}:`, x, y);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(
        value === 'Unrated' ? 140 : 112,
        value === 'Unrated' ? 130 : 2,
        value === 'Unrated' ? 134 : 15
      );
      doc.text(value, x + 21, y);
    };

    drawMetricCell(col1X, currentY, 'Sweetness', formatScore(test.perceptions.sweetness));
    drawMetricCell(col2X, currentY, 'Freshness', formatScore(test.perceptions.freshness));
    currentY += 4.5;

    drawMetricCell(col1X, currentY, 'Warmth', formatScore(test.perceptions.warmth));
    drawMetricCell(col2X, currentY, 'Intensity', intensityLabel);
    currentY += 5.5;

    // Home Wear Atmosphere & Longevity (if present)
    if (homeWearLines.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(70, 60, 64);
      doc.text('HOME WEAR:', innerLeft, currentY);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(90, 80, 84);
      doc.text(homeWearLines, innerLeft + 22, currentY);
      currentY += homeWearLines.length * 4 + 2;
    }

    // Tags
    if (tagLines.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(70, 60, 64);
      doc.text('TAGS:', innerLeft, currentY);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(112, 2, 15);
      doc.text(tagLines, innerLeft + 13, currentY);
      currentY += tagLines.length * 4 + 2;
    }

    // Wear Checkpoints
    if (checkpointWrapped.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(70, 60, 64);
      doc.text('CHECKPOINTS:', innerLeft, currentY);
      currentY += 4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(80, 72, 75);

      for (const lines of checkpointWrapped) {
        doc.text(lines, innerLeft + 2, currentY);
        currentY += lines.length * 3.8;
      }
      currentY += 1.5;
    }

    // Personal Review Notes
    if (reviewLines.length > 0) {
      doc.setFont('times', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(40, 32, 34);
      doc.text(reviewLines, innerLeft, currentY + 0.5);
    }

    cursorY += blockHeight + 4;
  });

  // Footer / Page numbers
  const totalPages = doc.internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(150, 140, 145);
    doc.text(
      `Project Olfact — Local-First Personal Scent Journal  ·  Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  // Trigger download
  const slug = isSingle
    ? singleName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'fragrance'
    : 'scent-journal';
  const filename = `olfact-${slug}-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
}
