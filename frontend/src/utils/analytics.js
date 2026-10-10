// Aggregations for the Analytics page. All times are minutes; only completed flights count.
import { departureDateTime, isUpcoming, toDateKey, todayKey } from './dates';
import { flightMinutes, hasLogbookFields, ROLES } from './logbook';
import { splitAirport } from './flightStats';
import { AIRPORT_COORDS } from './airports';

export const PERIODS = [
  { value: '12m', label: 'Last 12 months' },
  { value: 'ytd', label: 'This year' },
  { value: 'last-year', label: 'Last year' },
  { value: 'all', label: 'All time' },
];

const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

const monthBuckets = (firstMonth, count) =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + i, 1);
    return {
      key: monthKey(d),
      label: d.toLocaleDateString(undefined, { month: 'short' }),
      longLabel: d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    };
  });

// Date range for a period, the matching previous period, and how to bucket the chart.
export const getPeriod = (period, flights, now = new Date()) => {
  const year = now.getFullYear();
  if (period === 'ytd' || period === 'last-year') {
    const y = period === 'ytd' ? year : year - 1;
    return {
      start: `${y}-01-01`,
      end: period === 'ytd' ? todayKey(now) : `${y}-12-31`,
      prevStart: `${y - 1}-01-01`,
      prevEnd: period === 'ytd' ? `${y - 1}${todayKey(now).slice(4)}` : `${y - 1}-12-31`,
      buckets: monthBuckets(new Date(y, 0, 1), 12),
      bucketOf: (key) => key.slice(0, 7),
      // previous period's month lines up with this period's month
      prevBucketOf: (key) => `${Number(key.slice(0, 4)) + 1}${key.slice(4, 7)}`,
      currentLabel: String(y),
      previousLabel: String(y - 1),
    };
  }
  if (period === 'all') {
    const years = flights.map((f) => Number(toDateKey(f.date).slice(0, 4)));
    const first = years.length ? Math.min(...years) : year;
    const buckets = Array.from({ length: year - first + 1 }, (_, i) => {
      const y = String(first + i);
      return { key: y, label: y, longLabel: y };
    });
    return {
      start: null,
      end: todayKey(now),
      prevStart: null,
      prevEnd: null,
      buckets,
      bucketOf: (key) => key.slice(0, 4),
      currentLabel: 'All time',
    };
  }
  // last 12 months, including the current one
  const firstMonth = new Date(year, now.getMonth() - 11, 1);
  const prevFirst = new Date(year - 1, now.getMonth() - 11, 1);
  const prevEndDate = new Date(now);
  prevEndDate.setFullYear(year - 1);
  return {
    start: todayKey(firstMonth),
    end: todayKey(now),
    prevStart: todayKey(prevFirst),
    prevEnd: todayKey(prevEndDate),
    buckets: monthBuckets(firstMonth, 12),
    bucketOf: (key) => key.slice(0, 7),
    prevBucketOf: (key) => `${Number(key.slice(0, 4)) + 1}${key.slice(4, 7)}`,
    currentLabel: 'Last 12 months',
    previousLabel: 'Previous 12 months',
  };
};

const inRange = (log, start, end) => {
  const key = toDateKey(log.date);
  return (!start || key >= start) && (!end || key <= end);
};

const sumMinutes = (flights) => flights.reduce((t, f) => t + flightMinutes(f), 0);

const kpisFor = (flights) => {
  const total = sumMinutes(flights);
  const longest = flights.reduce(
    (best, f) => (flightMinutes(f) > (best ? flightMinutes(best) : -1) ? f : best),
    null
  );
  const airports = new Set(
    flights.flatMap((f) => [splitAirport(f.whereFrom).code, splitAirport(f.destination).code])
  );
  return {
    total,
    flights: flights.length,
    average: flights.length ? total / flights.length : 0,
    longest,
    longestMinutes: longest ? flightMinutes(longest) : 0,
    airports: airports.size,
  };
};

// Sorted [{ label, minutes, flights }] grouped by key(flight)
const groupMinutes = (flights, keyOf) => {
  const groups = new Map();
  for (const f of flights) {
    const key = keyOf(f);
    const g = groups.get(key) ?? { label: key, minutes: 0, flights: 0 };
    g.minutes += flightMinutes(f);
    g.flights += 1;
    groups.set(key, g);
  }
  return [...groups.values()].sort((a, b) => b.minutes - a.minutes);
};

// Undirected routes (WIL–NYK and NYK–WIL are one route)
const routeKey = (f) =>
  [splitAirport(f.whereFrom).code, splitAirport(f.destination).code].sort().join('–');

export const getAnalytics = (flightLogs, period, now = new Date()) => {
  const completed = flightLogs.filter((f) => !isUpcoming(f, now));
  const p = getPeriod(period, completed, now);
  const current = completed.filter((f) => inRange(f, p.start, p.end));
  const previous =
    p.prevStart && p.prevEnd ? completed.filter((f) => inRange(f, p.prevStart, p.prevEnd)) : null;

  // Chart buckets with current (and previous) minutes
  const series = p.buckets.map((b) => ({ ...b, current: 0, previous: 0, flights: 0 }));
  const byKey = Object.fromEntries(series.map((b) => [b.key, b]));
  for (const f of current) {
    const b = byKey[p.bucketOf(toDateKey(f.date))];
    if (b) {
      b.current += flightMinutes(f);
      b.flights += 1;
    }
  }
  for (const f of previous ?? []) {
    const b = byKey[p.prevBucketOf(toDateKey(f.date))];
    if (b) b.previous += flightMinutes(f);
  }

  const roleLabels = Object.fromEntries(ROLES.map((r) => [r.value, r.label]));

  const routes = groupMinutes(current, routeKey).map((r) => {
    const flightsOnRoute = current.filter((f) => routeKey(f) === r.label);
    const last = flightsOnRoute.reduce((a, b) =>
      departureDateTime(a) > departureDateTime(b) ? a : b
    );
    return { ...r, last: last.date };
  });

  // Map: only routes where both ends have known coordinates
  const mapped = routes.filter((r) => r.label.split('–').every((code) => AIRPORT_COORDS[code]));
  const mapAirports = [...new Set(mapped.flatMap((r) => r.label.split('–')))].map((code) => ({
    code,
    ...AIRPORT_COORDS[code],
    flights: current.filter(
      (f) => splitAirport(f.whereFrom).code === code || splitAirport(f.destination).code === code
    ).length,
  }));

  return {
    period: p,
    kpis: kpisFor(current),
    previousKpis: previous ? kpisFor(previous) : null,
    series,
    hasPrevious: Boolean(previous && previous.length),
    byType: groupMinutes(current, (f) => f.aircraftType),
    byRole: groupMinutes(current, (f) =>
      hasLogbookFields(f) ? roleLabels[f.role] : 'Not recorded'
    ),
    routes,
    map: { routes: mapped, airports: mapAirports, unmapped: routes.length - mapped.length },
  };
};
