// Flight dates are calendar dates. The API stores them as UTC midnight, so always read them
// back in UTC; using local time would show the previous day for anyone west of Greenwich.

// Date | string -> "yyyy-MM-dd"
export const toDateKey = (date) => new Date(date).toISOString().slice(0, 10);

// A local calendar date (default today) as "yyyy-MM-dd", the format <input type="date"> uses
export const todayKey = (d = new Date()) => {
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

export const formatFlightDate = (
  date,
  options = { day: '2-digit', month: 'short', year: 'numeric' }
) => new Date(date).toLocaleDateString(undefined, { ...options, timeZone: 'UTC' });

// Departure as a local Date, e.g. "2026-10-12" + "09:30"
export const departureDateTime = (log) => new Date(`${toDateKey(log.date)}T${log.departureTime}`);

// A flight is upcoming until its departure time has passed.
export const isUpcoming = (log, now = new Date()) => departureDateTime(log) > now;

export const splitByStatus = (flightLogs, now = new Date()) => {
  const completed = [];
  const upcoming = [];
  for (const log of flightLogs) (isUpcoming(log, now) ? upcoming : completed).push(log);
  return { completed, upcoming };
};

// "Today", "Tomorrow", "In 5 days"
export const relativeDay = (log, now = new Date()) => {
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((start(departureDateTime(log)) - start(now)) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 7) return `In ${days} days`;
  const weeks = Math.round(days / 7);
  return days < 30 ? `In ${weeks} week${weeks > 1 ? 's' : ''}` : `In ${Math.round(days / 30)} mo`;
};
