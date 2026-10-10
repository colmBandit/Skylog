import {
  getFlightDurationHours,
  getMostVisitedDestination,
  getFavoriteAircraftType,
  splitAirport,
} from './flightStats';
import { formatFlightDate, todayKey } from './dates';
import { roleLabel, formatHM, flightMinutes, hasLogbookFields, getLogbookTotals } from './logbook';

// Brand colours as RGB for jsPDF
const NAVY = [11, 18, 32];
const NAVY_SOFT = [15, 24, 41];
const SKY = [56, 189, 248];
const SKY_DARK = [3, 105, 161];
const INK = [30, 41, 59];
const MUTED = [100, 116, 139];
const LINE = [226, 232, 240];
const ROW_ALT = [248, 250, 252];
const PANEL = [241, 245, 249];

const PAGE_W = 297; // A4 landscape, mm
const PAGE_H = 210;
const MARGIN = 14;

// Column order matters: TIME_COL etc. index into it for the totals row.
const HEAD = [
  '#',
  'Date',
  'From',
  'To',
  'Aircraft',
  'Reg.',
  'Dep',
  'Arr',
  'Time',
  'Role',
  'Night',
  'IFR',
  'Ldg D/N',
  'Remarks',
];
const TIME_COL = 8;

const remarks = (log) =>
  [
    log.landingType,
    log.picName &&
      `${log.role === 'instructor' ? 'Student' : log.role === 'dual' ? 'Instructor' : 'PIC'}: ${log.picName}`,
    log.crossCountry && 'Cross-country',
    log.notes,
  ]
    .filter(Boolean)
    .join(' · ');

const toRow = (log, index) => {
  const recorded = hasLogbookFields(log);
  return [
    index + 1,
    formatFlightDate(log.date),
    splitAirport(log.whereFrom).code,
    splitAirport(log.destination).code,
    log.aircraftType,
    log.aircraftRegistration || '-',
    log.departureTime,
    log.arrivalTime,
    formatHM(flightMinutes(log)),
    recorded ? roleLabel(log.role) : '-',
    recorded ? formatHM(log.nightMinutes) : '-',
    recorded ? formatHM(log.instrumentMinutes) : '-',
    recorded ? `${log.dayLandings ?? 0} / ${log.nightLandings ?? 0}` : '-',
    remarks(log),
  ];
};

const totalHours = (logs) => logs.reduce((sum, log) => sum + getFlightDurationHours(log), 0);

const drawHeader = (doc, user) => {
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 30, 'F');
  doc.setFillColor(...SKY);
  doc.rect(0, 30, PAGE_W, 0.8, 'F');

  // Wordmark: "Sky" in white, "Log" in sky blue
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text('Sky', MARGIN, 16);
  doc.setTextColor(...SKY);
  doc.text('Log', MARGIN + doc.getTextWidth('Sky'), 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(150, 167, 194);
  doc.setCharSpace(0.6);
  doc.text('PILOT FLIGHT LOGBOOK', MARGIN, 23);
  doc.setCharSpace(0);

  const right = PAGE_W - MARGIN;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(`${user.firstName} ${user.lastName}`, right, 13, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(150, 167, 194);
  doc.text(`@${user.username}  ·  ${user.email}`, right, 19, { align: 'right' });
  doc.text(`Generated ${formatFlightDate(todayKey())}`, right, 24, { align: 'right' });
};

const drawSummary = (doc, completed, periodLabel, y) => {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(`Period: ${periodLabel}`, MARGIN, y);

  const hours = totalHours(completed);
  const cards = [
    ['Completed flights', String(completed.length)],
    ['Total flight time', `${formatHM(hours * 60)}  (${hours.toFixed(2)} h)`],
    ['Top destination', getMostVisitedDestination(completed) || '-'],
    ['Top aircraft', getFavoriteAircraftType(completed) || '-'],
  ];
  const gap = 5;
  const width = (PAGE_W - MARGIN * 2 - gap * (cards.length - 1)) / cards.length;
  const top = y + 4;

  cards.forEach(([label, value], i) => {
    const x = MARGIN + i * (width + gap);
    doc.setFillColor(...PANEL);
    doc.roundedRect(x, top, width, 18, 2, 2, 'F');
    doc.setFillColor(...SKY);
    doc.rect(x, top, 1.2, 18, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), x + 5, top + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...INK);
    const fitted = doc.splitTextToSize(value, width - 9)[0];
    doc.text(fitted, x + 5, top + 13.5);
  });

  // Licence-style breakdown under the cards
  const t = getLogbookTotals(completed);
  const parts = [
    `PIC ${formatHM(t.byRole.pic)}`,
    `Co-pilot ${formatHM(t.byRole.copilot)}`,
    `Dual ${formatHM(t.byRole.dual)}`,
    `Instructor ${formatHM(t.byRole.instructor)}`,
    `Night ${formatHM(t.night)}`,
    `Instrument ${formatHM(t.instrument)}`,
    `Cross-country ${formatHM(t.crossCountry)}`,
    `Landings ${t.dayLandings} day / ${t.nightLandings} night`,
  ];
  if (t.byRole.unspecified) parts.push(`Role not recorded ${formatHM(t.byRole.unspecified)}`);

  const rowTop = top + 22;
  doc.setFillColor(...PANEL);
  doc.roundedRect(MARGIN, rowTop, PAGE_W - MARGIN * 2, 9, 2, 2, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...INK);
  doc.text(parts.join('     '), MARGIN + 5, rowTop + 5.8);

  return rowTop + 9;
};

const drawSectionTitle = (doc, title, count, y) => {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text(title, MARGIN, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(
    `${count} ${count === 1 ? 'flight' : 'flights'}`,
    MARGIN + doc.getTextWidth(title) + 9,
    y
  );
};

const tableStyles = (headColor) => ({
  theme: 'plain',
  margin: { left: MARGIN, right: MARGIN, bottom: 18, top: 16 },
  styles: {
    font: 'helvetica',
    fontSize: 8,
    textColor: INK,
    cellPadding: { top: 2.4, bottom: 2.4, left: 2, right: 2 },
    lineColor: LINE,
    lineWidth: { bottom: 0.2 },
    valign: 'middle',
  },
  headStyles: {
    fillColor: headColor,
    textColor: [255, 255, 255],
    fontStyle: 'bold',
    fontSize: 7.5,
    lineWidth: 0,
  },
  alternateRowStyles: { fillColor: ROW_ALT },
  columnStyles: {
    0: { cellWidth: 8, textColor: MUTED },
    1: { cellWidth: 22 },
    2: { cellWidth: 12, fontStyle: 'bold' },
    3: { cellWidth: 12, fontStyle: 'bold' },
    4: { cellWidth: 26 },
    5: { cellWidth: 16, font: 'courier' },
    6: { cellWidth: 14, font: 'courier' }, // "09:00" in courier needs ~13mm with padding
    7: { cellWidth: 14, font: 'courier' },
    8: { cellWidth: 14, font: 'courier', fontStyle: 'bold' },
    9: { cellWidth: 16 },
    10: { cellWidth: 13, font: 'courier' },
    11: { cellWidth: 13, font: 'courier' },
    12: { cellWidth: 14, font: 'courier', halign: 'center' },
    13: { cellWidth: 'auto', textColor: MUTED, fontSize: 7.5 },
  },
});

// Small header on continuation pages so every page is identifiable.
const drawContinuationHeader = (doc, user) => {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...SKY_DARK);
  doc.text('SkyLog', MARGIN, 10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...MUTED);
  doc.text(`Flight logbook  ·  ${user.firstName} ${user.lastName}`, MARGIN + 13, 10);
};

const drawFooters = (doc, user) => {
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    if (page > 1) drawContinuationHeader(doc, user);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, PAGE_H - 11, PAGE_W - MARGIN, PAGE_H - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text('SkyLog  ·  Digital pilot logbook', MARGIN, PAGE_H - 6.5);
    doc.text(`Page ${page} of ${pages}`, PAGE_W - MARGIN, PAGE_H - 6.5, { align: 'right' });
  }
};

const drawCertification = (doc, user, y) => {
  // Block is ~16mm tall; keep it clear of the footer rule at PAGE_H - 11
  if (y > PAGE_H - 30) {
    doc.addPage();
    y = 24;
  }
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text('I certify that the entries in this logbook are true and correct.', MARGIN, y);

  const lineY = y + 12;
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, lineY, MARGIN + 80, lineY);
  doc.line(MARGIN + 100, lineY, MARGIN + 150, lineY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Pilot signature  (${user.firstName} ${user.lastName})`, MARGIN, lineY + 5);
  doc.text('Date', MARGIN + 100, lineY + 5);
};

/**
 * Builds and downloads the logbook PDF.
 * @param {object} opts
 * @param {object} opts.user        signed-in user
 * @param {Array}  opts.completed   completed flights to include (any order)
 * @param {Array}  opts.upcoming    upcoming flights to include (any order)
 * @param {string} opts.periodLabel e.g. "All time" or "Last 90 days"
 */
export const exportLogbookPdf = async ({ user, completed, upcoming, periodLabel }) => {
  // Loaded on demand: the PDF libraries are large and only needed here.
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setProperties({
    title: `SkyLog flight logbook - ${user.firstName} ${user.lastName}`,
    author: `${user.firstName} ${user.lastName}`,
    creator: 'SkyLog',
  });

  const byDateAsc = (a, b) =>
    new Date(a.date) - new Date(b.date) || a.departureTime.localeCompare(b.departureTime);
  const flown = [...completed].sort(byDateAsc);
  const planned = [...upcoming].sort(byDateAsc);

  drawHeader(doc, user);
  let y = drawSummary(doc, flown, periodLabel, 40) + 12;

  drawSectionTitle(doc, 'Completed flights', flown.length, y);
  autoTable(doc, {
    ...tableStyles(NAVY_SOFT),
    startY: y + 3,
    head: [HEAD],
    body: flown.length
      ? flown.map(toRow)
      : [
          [
            {
              content: 'No completed flights in this period.',
              colSpan: HEAD.length,
              styles: { halign: 'center', textColor: MUTED },
            },
          ],
        ],
    foot: flown.length
      ? [
          (() => {
            const t = getLogbookTotals(flown);
            return [
              { content: 'Total', colSpan: TIME_COL, styles: { halign: 'right' } },
              formatHM(t.total),
              '',
              formatHM(t.night),
              formatHM(t.instrument),
              `${t.dayLandings} / ${t.nightLandings}`,
              `${flown.length} flights`,
            ];
          })(),
        ]
      : undefined,
    footStyles: {
      fillColor: [224, 242, 254],
      textColor: SKY_DARK,
      fontStyle: 'bold',
      font: 'courier',
    },
    showFoot: 'lastPage',
  });
  y = doc.lastAutoTable.finalY + 12;

  if (planned.length) {
    if (y > PAGE_H - 40) {
      doc.addPage();
      y = 24;
    }
    drawSectionTitle(doc, 'Upcoming flights', planned.length, y);
    autoTable(doc, {
      ...tableStyles(SKY_DARK),
      startY: y + 3,
      head: [HEAD.map((h) => (h === 'Time' ? 'Planned' : h))],
      body: planned.map(toRow),
    });
    y = doc.lastAutoTable.finalY + 12;
  }

  drawCertification(doc, user, y + 4);
  drawFooters(doc, user);

  doc.save(`skylog-logbook-${todayKey()}.pdf`);
};
