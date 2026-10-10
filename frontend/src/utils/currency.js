// Recency (from logged landings) and document expiry.
//
// Recency uses the common ICAO-style baseline: 3 landings in the preceding 90 days, and
// 3 night landings for night currency, checked per aircraft type. Authorities differ
// (e.g. EASA night needs only 1 night landing), so the UI presents this as a guide.
import { departureDateTime, isUpcoming, toDateKey, todayKey } from './dates';
import { hasLogbookFields } from './logbook';

export const RECENCY_DAYS = 90;
export const REQUIRED_LANDINGS = 3;
export const RECENCY_WARN_DAYS = 14;
export const DOCUMENT_WARN_DAYS = 30;

const DAY_MS = 86_400_000;

// Whole days from today's local date to a "yyyy-MM-dd" key (negative = in the past)
export const daysUntil = (dateKey, now = new Date()) =>
  Math.round((new Date(`${dateKey}T00:00:00`) - new Date(`${todayKey(now)}T00:00:00`)) / DAY_MS);

const addDays = (dateKey, days) => {
  const d = new Date(`${dateKey}T00:00:00`);
  d.setDate(d.getDate() + days);
  return todayKey(d);
};

// Status for one set of flights: landings in the window, and the date currency runs out
// (when the landing that brings the count to 3 drops out of the 90-day window).
const recencyFor = (flights, countLandings, now) => {
  const newestFirst = [...flights].sort((a, b) => departureDateTime(b) - departureDateTime(a));
  let landings = 0;
  let currentUntil = null;
  for (const log of newestFirst) {
    landings += countLandings(log);
    if (!currentUntil && landings >= REQUIRED_LANDINGS) {
      currentUntil = addDays(toDateKey(log.date), RECENCY_DAYS);
    }
  }
  const daysLeft = currentUntil ? daysUntil(currentUntil, now) : null;
  const status = !currentUntil ? 'lapsed' : daysLeft <= RECENCY_WARN_DAYS ? 'expiring' : 'current';
  return {
    landings,
    needed: Math.max(0, REQUIRED_LANDINGS - landings),
    currentUntil,
    daysLeft,
    status,
  };
};

export const getRecency = (flightLogs, now = new Date()) => {
  const windowStart = new Date(now.getTime() - RECENCY_DAYS * DAY_MS);
  const inWindow = flightLogs.filter(
    (log) => !isUpcoming(log, now) && departureDateTime(log) >= windowStart
  );
  const tracked = inWindow.filter(hasLogbookFields);
  const allLandings = (log) => (log.dayLandings || 0) + (log.nightLandings || 0);

  const types = [...new Set(tracked.map((log) => log.aircraftType))].sort();
  return {
    day: recencyFor(tracked, allLandings, now),
    night: recencyFor(tracked, (log) => log.nightLandings || 0, now),
    byType: types.map((type) => ({
      type,
      ...recencyFor(
        tracked.filter((log) => log.aircraftType === type),
        allLandings,
        now
      ),
    })),
    // flights in the window logged before landings were recorded; they can't count
    untracked: inWindow.length - tracked.length,
    hasTrackedFlights: flightLogs.some(hasLogbookFields),
  };
};

export const DOCUMENT_KINDS = [
  { value: 'medical', label: 'Medical certificate' },
  { value: 'licence', label: 'Licence' },
  { value: 'rating', label: 'Rating' },
  { value: 'other', label: 'Other' },
];

export const documentKindLabel = (kind) =>
  DOCUMENT_KINDS.find((k) => k.value === kind)?.label ?? 'Document';

// { status: 'none' | 'valid' | 'expiring' | 'expired', daysLeft }
export const documentStatus = (doc, now = new Date()) => {
  if (!doc.expiresOn) return { status: 'none', daysLeft: null };
  const daysLeft = daysUntil(toDateKey(doc.expiresOn), now);
  if (daysLeft < 0) return { status: 'expired', daysLeft };
  if (daysLeft <= DOCUMENT_WARN_DAYS) return { status: 'expiring', daysLeft };
  return { status: 'valid', daysLeft };
};

// "today", "in 1 day", "in 12 days", "3 days ago"
export const describeDays = (days) => {
  if (days === 0) return 'today';
  if (days > 0) return `in ${days} day${days === 1 ? '' : 's'}`;
  return `${-days} day${days === -1 ? '' : 's'} ago`;
};

// Things worth flagging on the dashboard, most serious first.
export const getCurrencyAlerts = (user, flightLogs, now = new Date()) => {
  const alerts = [];
  for (const doc of user?.documents ?? []) {
    const { status, daysLeft } = documentStatus(doc, now);
    if (status === 'expired') {
      alerts.push({ level: 'danger', text: `${doc.name} expired ${describeDays(daysLeft)}` });
    } else if (status === 'expiring') {
      alerts.push({ level: 'warning', text: `${doc.name} expires ${describeDays(daysLeft)}` });
    }
  }

  const recency = getRecency(flightLogs, now);
  if (recency.hasTrackedFlights) {
    if (recency.day.status === 'lapsed') {
      alerts.push({
        level: 'warning',
        text: `Not passenger-current: ${recency.day.needed} more landing${recency.day.needed === 1 ? '' : 's'} needed`,
      });
    } else if (recency.day.status === 'expiring') {
      alerts.push({
        level: 'warning',
        text: `Passenger currency runs out ${describeDays(recency.day.daysLeft)}`,
      });
    }
  }

  return alerts.sort((a, b) => (a.level === b.level ? 0 : a.level === 'danger' ? -1 : 1));
};
