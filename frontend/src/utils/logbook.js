// Pilot-logbook fields: roles, h:mm durations and the totals licences ask for.
import { getFlightDurationHours } from './flightStats';

export const ROLES = [
  { value: 'pic', label: 'PIC', long: 'Pilot in command' },
  { value: 'copilot', label: 'Co-pilot', long: 'Co-pilot / SIC' },
  { value: 'dual', label: 'Dual', long: 'Dual (under instruction)' },
  { value: 'instructor', label: 'Instructor', long: 'Flight instructor' },
];

export const roleLabel = (role) => ROLES.find((r) => r.value === role)?.label ?? '—';

// Flight time in whole minutes
export const flightMinutes = (log) => Math.round(getFlightDurationHours(log) * 60);

// 95 -> "1:35"
export const formatHM = (minutes) => {
  const m = Math.max(0, Math.round(minutes || 0));
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};

// "1:35", "1.5", "2", "" -> minutes (empty = 0); null when the text isn't a duration.
export const parseDuration = (text) => {
  const value = String(text ?? '').trim();
  if (!value) return 0;
  const hm = value.match(/^(\d{1,2}):([0-5]\d)$/);
  if (hm) return Number(hm[1]) * 60 + Number(hm[2]);
  if (/^\d{1,2}(\.\d+)?$/.test(value)) return Math.round(Number(value) * 60);
  return null;
};

// True once a flight has the logbook fields (flights logged earlier don't).
export const hasLogbookFields = (log) => Boolean(log.role);

// Totals in minutes / counts across flights. Flights without logbook fields are counted
// in total time and under `unspecified`, never guessed into a role.
export const getLogbookTotals = (flightLogs) => {
  const totals = {
    total: 0,
    byRole: { pic: 0, copilot: 0, dual: 0, instructor: 0, unspecified: 0 },
    night: 0,
    instrument: 0,
    crossCountry: 0,
    dayLandings: 0,
    nightLandings: 0,
  };
  for (const log of flightLogs) {
    const minutes = flightMinutes(log);
    totals.total += minutes;
    totals.byRole[hasLogbookFields(log) ? log.role : 'unspecified'] += minutes;
    totals.night += log.nightMinutes || 0;
    totals.instrument += log.instrumentMinutes || 0;
    if (log.crossCountry) totals.crossCountry += minutes;
    totals.dayLandings += log.dayLandings || 0;
    totals.nightLandings += log.nightLandings || 0;
  }
  return totals;
};
