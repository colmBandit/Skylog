import { getFlightDurationHours } from './flightStats';
import { toDateKey, isUpcoming, todayKey } from './dates';

const COLUMNS = [
  ['Date', (log) => toDateKey(log.date)],
  ['Status', (log) => (isUpcoming(log) ? 'Upcoming' : 'Completed')],
  ['From', (log) => log.whereFrom],
  ['To', (log) => log.destination],
  ['Aircraft', (log) => log.aircraftType],
  ['Departure', (log) => log.departureTime],
  ['Arrival', (log) => log.arrivalTime],
  ['Duration (h)', (log) => getFlightDurationHours(log).toFixed(2)],
  ['Landing', (log) => log.landingType],
  ['Notes', (log) => log.notes || ''],
];

// Quote every field; neutralise leading =,+,-,@ so spreadsheets don't run them as formulas.
const cell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export const exportFlightsCsv = (flightLogs) => {
  const sorted = [...flightLogs].sort((a, b) => new Date(a.date) - new Date(b.date));
  const lines = [
    COLUMNS.map(([header]) => cell(header)).join(','),
    ...sorted.map((log) => COLUMNS.map(([, get]) => cell(get(log))).join(',')),
  ];
  // BOM so Excel opens the file as UTF-8
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `skylog-flights-${todayKey()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
