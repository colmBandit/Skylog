// Stats shared by the Dashboard and Profile pages.

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// Duration in hours; an arrival earlier than departure means the flight crossed midnight.
export const getFlightDurationHours = (log) => {
  let minutes = toMinutes(log.arrivalTime) - toMinutes(log.departureTime);
  if (minutes < 0) minutes += 24 * 60;
  return minutes / 60;
};

export const getTotalFlightHours = (flightLogs) =>
  flightLogs.reduce((total, log) => total + getFlightDurationHours(log), 0).toFixed(2);

const mostCommon = (flightLogs, field) => {
  const counts = flightLogs.reduce((acc, log) => {
    acc[log[field]] = (acc[log[field]] || 0) + 1;
    return acc;
  }, {});
  return Object.keys(counts).reduce((a, b) => (counts[a] >= counts[b] ? a : b), '');
};

export const getMostVisitedDestination = (flightLogs) => mostCommon(flightLogs, 'destination');

export const getFavoriteAircraftType = (flightLogs) => mostCommon(flightLogs, 'aircraftType');

// Hours flown in each of the last `months` calendar months, oldest first; empty months are 0.
export const getHoursByMonth = (flightLogs, months = 12, now = new Date()) => {
  const buckets = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString(undefined, { month: 'short' }),
      longLabel: d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
      hours: 0,
      flights: 0,
    });
  }
  const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]));
  for (const log of flightLogs) {
    const bucket = byKey[new Date(log.date).toISOString().slice(0, 7)];
    if (bucket) {
      bucket.hours += getFlightDurationHours(log);
      bucket.flights += 1;
    }
  }
  return buckets;
};

// 1.5 -> "1h 30m"
export const formatDuration = (hours) => {
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
};

// "Wilson (WIL)" -> { code: 'WIL', name: 'Wilson' }; free text falls back to itself.
export const splitAirport = (value = '') => {
  const match = value.match(/^(.*?)\s*\(([A-Za-z0-9]{3,4})\)\s*$/);
  return match ? { code: match[2].toUpperCase(), name: match[1] } : { code: value, name: '' };
};
