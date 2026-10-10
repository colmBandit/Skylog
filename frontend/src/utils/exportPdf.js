import {
  getFlightDurationHours,
  getMostVisitedDestination,
  getFavoriteAircraftType,
  formatDuration,
  splitAirport,
} from './flightStats';
import { formatFlightDate, todayKey } from './dates';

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

const HEAD = ['#', 'Date', 'From', 'To', 'Aircraft', 'Dep', 'Arr', 'Time', 'Landing', 'Notes'];

const toRow = (log, index) => [
  index + 1,
  formatFlightDate(log.date),
  splitAirport(log.whereFrom).code,
  splitAirport(log.destination).code,
  log.aircraftType,
  log.departureTime,
  log.arrivalTime,
  formatDuration(getFlightDurationHours(log)),
  log.landingType,
  log.notes || '',
];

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
    ['Total flight time', `${formatDuration(hours)}  (${hours.toFixed(2)} h)`],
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

  return top + 18;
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
    fontSize: 8.5,
    textColor: INK,
    cellPadding: { top: 2.6, bottom: 2.6, left: 2.5, right: 2.5 },
    lineColor: LINE,
    lineWidth: { bottom: 0.2 },
    valign: 'middle',
  },
  headStyles: {
    fillColor: headColor,
    textColor: [255, 255, 255],
    fontStyle: 'bold',
    fontSize: 8,
    lineWidth: 0,
  },
  alternateRowStyles: { fillColor: ROW_ALT },
  columnStyles: {
    0: { cellWidth: 9, textColor: MUTED },
    1: { cellWidth: 24 },
    2: { cellWidth: 16, fontStyle: 'bold' },
    3: { cellWidth: 16, fontStyle: 'bold' },
    4: { cellWidth: 38 },
    5: { cellWidth: 14, font: 'courier' },
    6: { cellWidth: 14, font: 'courier' },
    7: { cellWidth: 18, font: 'courier', fontStyle: 'bold' },
    8: { cellWidth: 34 },
    9: { cellWidth: 'auto', textColor: MUTED },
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
  if (y > PAGE_H - 48) {
    doc.addPage();
    y = 24;
  }
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text('I certify that the entries in this logbook are true and correct.', MARGIN, y);

  const lineY = y + 18;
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
          [
            { content: 'Total', colSpan: 7, styles: { halign: 'right' } },
            formatDuration(totalHours(flown)),
            { content: `${flown.length} flights`, colSpan: 2 },
          ],
        ]
      : undefined,
    footStyles: {
      fillColor: [224, 242, 254],
      textColor: SKY_DARK,
      fontStyle: 'bold',
      font: 'helvetica',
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
