import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaPlane,
  FaPen,
  FaTrashAlt,
  FaPlus,
  FaRedoAlt,
  FaSearch,
  FaFilePdf,
  FaFileCsv,
  FaLongArrowAltRight,
  FaChevronLeft,
  FaChevronRight,
} from 'react-icons/fa';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getFlightDurationHours, formatDuration, splitAirport } from '../utils/flightStats';
import {
  formatFlightDate,
  isUpcoming,
  todayKey,
  toDateKey,
  departureDateTime,
} from '../utils/dates';
import { roleLabel, formatHM, hasLogbookFields } from '../utils/logbook';
import { exportLogbookPdf } from '../utils/exportPdf';
import { exportFlightsCsv } from '../utils/exportCsv';
import './FlightLog.css';

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'upcoming', label: 'Upcoming' },
];

const PERIOD_OPTIONS = [
  { value: 'all', label: 'All time' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: '365', label: 'Last 12 months' },
  { value: 'year', label: 'This year' },
];

// First calendar date ("yyyy-MM-dd") included by a period filter, or null for all time.
const periodStart = (period) => {
  if (period === 'all') return null;
  if (period === 'year') return `${new Date().getFullYear()}-01-01`;
  const d = new Date();
  d.setDate(d.getDate() - Number(period));
  return todayKey(d);
};

const matchesQuery = (log, query) =>
  [
    log.whereFrom,
    log.destination,
    log.aircraftType,
    log.aircraftRegistration,
    log.picName,
    log.landingType,
    log.notes,
  ]
    .join(' ')
    .toLowerCase()
    .includes(query);

const FlightLog = ({ flightLogs, setFlightLogs }) => {
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [period, setPeriod] = useState('all');
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);

  const filtered = useMemo(() => {
    const start = periodStart(period);
    const q = query.trim().toLowerCase();
    return flightLogs
      .filter((log) => {
        const upcoming = isUpcoming(log);
        if (status === 'completed' && upcoming) return false;
        if (status === 'upcoming' && !upcoming) return false;
        if (start && toDateKey(log.date) < start) return false;
        return !q || matchesQuery(log, q);
      })
      .sort((a, b) => departureDateTime(b) - departureDateTime(a));
  }, [flightLogs, query, status, period]);

  // Back to page 1 whenever the filters change
  useEffect(() => setPage(1), [query, status, period]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const isFiltered = query || status !== 'all' || period !== 'all';

  const clearFilters = () => {
    setQuery('');
    setStatus('all');
    setPeriod('all');
  };

  const deleteLog = async (log) => {
    const route = `${splitAirport(log.whereFrom).code} → ${splitAirport(log.destination).code}`;
    if (!window.confirm(`Delete the ${formatFlightDate(log.date)} flight (${route})?`)) return;
    try {
      await api.delete(`/flights/${log._id}`);
      setFlightLogs((logs) => logs.filter((l) => l._id !== log._id));
      showToast('Flight deleted');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete flight log.'), 'error');
    }
  };

  const exportPdf = async () => {
    setExporting(true);
    try {
      const periodLabel = [
        PERIOD_OPTIONS.find((p) => p.value === period).label,
        query.trim() && `matching "${query.trim()}"`,
      ]
        .filter(Boolean)
        .join(' · ');
      await exportLogbookPdf({
        user,
        completed: filtered.filter((log) => !isUpcoming(log)),
        upcoming: filtered.filter((log) => isUpcoming(log)),
        periodLabel,
      });
      showToast('Logbook PDF downloaded');
    } catch (err) {
      console.error(err);
      showToast('Could not create the PDF. Please try again.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const exportCsv = () => {
    exportFlightsCsv(filtered);
    showToast('CSV downloaded');
  };

  if (flightLogs.length === 0) {
    return (
      <section className="card flight-log">
        <div className="empty-state">
          <span className="empty-state-icon">
            <FaPlane aria-hidden="true" />
          </span>
          <h3>No flights logged yet</h3>
          <p>Log a past flight or plan an upcoming one. It will show up here with your stats.</p>
          <Link to="/log-flight" className="btn btn-primary">
            <FaPlus aria-hidden="true" /> Log your first flight
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="card flight-log">
      <div className="flight-log-head">
        <div>
          <h2 className="card-title">Flight log</h2>
          <p className="card-subtitle">
            {isFiltered
              ? `${filtered.length} of ${flightLogs.length} flights`
              : `${flightLogs.length} flights`}
          </p>
        </div>
        <div className="flight-log-exports">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={exportPdf}
            disabled={!filtered.length || exporting}
          >
            <FaFilePdf aria-hidden="true" /> {exporting ? 'Preparing…' : 'PDF'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={exportCsv}
            disabled={!filtered.length}
          >
            <FaFileCsv aria-hidden="true" /> CSV
          </button>
        </div>
      </div>

      <div className="flight-log-toolbar">
        <label className="search">
          <FaSearch aria-hidden="true" />
          <span className="visually-hidden">Search flights</span>
          <input
            className="input"
            type="search"
            placeholder="Search airport, aircraft, notes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <div className="segmented" role="group" aria-label="Flight status">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={status === opt.value ? 'active' : ''}
              aria-pressed={status === opt.value}
              onClick={() => setStatus(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="period-select">
          <span className="visually-hidden">Time period</span>
          <select className="input" value={period} onChange={(e) => setPeriod(e.target.value)}>
            {PERIOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state compact">
          <h3>No flights match these filters</h3>
          <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="flight-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Route</th>
                <th>Aircraft</th>
                <th className="col-role">Role</th>
                <th className="col-times">Out – In</th>
                <th>Time</th>
                <th className="col-landing">Landings</th>
                <th className="col-notes">Notes</th>
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((log) => {
                const from = splitAirport(log.whereFrom);
                const to = splitAirport(log.destination);
                const upcoming = isUpcoming(log);
                return (
                  <tr key={log._id} className={upcoming ? 'is-upcoming' : ''}>
                    <td className="cell-date">
                      {formatFlightDate(log.date)}
                      {upcoming && <span className="badge badge-amber">Upcoming</span>}
                    </td>
                    <td>
                      <div className="route">
                        <span className="route-stop" title={log.whereFrom}>
                          <span className="mono">{from.code}</span>
                          {from.name && <small>{from.name}</small>}
                        </span>
                        <FaLongArrowAltRight className="route-arrow" aria-label="to" />
                        <span className="route-stop" title={log.destination}>
                          <span className="mono">{to.code}</span>
                          {to.name && <small>{to.name}</small>}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="cell-stack">
                        <span>{log.aircraftType}</span>
                        {log.aircraftRegistration && (
                          <small className="mono">{log.aircraftRegistration}</small>
                        )}
                      </div>
                    </td>
                    <td className="col-role">
                      {hasLogbookFields(log) ? (
                        <span
                          className={`badge role-badge role-${log.role}`}
                          title={log.picName || undefined}
                        >
                          {roleLabel(log.role)}
                        </span>
                      ) : (
                        <span className="muted" title="Logged before roles were tracked">
                          —
                        </span>
                      )}
                    </td>
                    <td className="mono cell-times col-times">
                      {log.departureTime} – {log.arrivalTime}
                    </td>
                    <td>
                      <div className="cell-stack">
                        <span className="mono">{formatDuration(getFlightDurationHours(log))}</span>
                        {(log.nightMinutes > 0 ||
                          log.instrumentMinutes > 0 ||
                          log.crossCountry) && (
                          <span className="time-tags">
                            {log.nightMinutes > 0 && (
                              <small title="Night time">N {formatHM(log.nightMinutes)}</small>
                            )}
                            {log.instrumentMinutes > 0 && (
                              <small title="Instrument time">
                                IFR {formatHM(log.instrumentMinutes)}
                              </small>
                            )}
                            {log.crossCountry && <small title="Cross-country">XC</small>}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="col-landing">
                      <div className="cell-stack">
                        <span className="mono" title="Day / night landings">
                          {hasLogbookFields(log)
                            ? `${log.dayLandings ?? 0} / ${log.nightLandings ?? 0}`
                            : '—'}
                        </span>
                        <small>{log.landingType}</small>
                      </div>
                    </td>
                    <td className="col-notes">
                      <span className="cell-notes" title={log.notes}>
                        {log.notes || <span className="muted">—</span>}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => navigate(`/log-flight?from=${log._id}`)}
                          title="Log again (copy this flight)"
                        >
                          <FaRedoAlt aria-hidden="true" />
                          <span className="visually-hidden">Log again</span>
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => navigate(`/log-flight/${log._id}`)}
                          title="Edit flight"
                        >
                          <FaPen aria-hidden="true" />
                          <span className="visually-hidden">Edit flight</span>
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => deleteLog(log)}
                          title="Delete flight"
                        >
                          <FaTrashAlt aria-hidden="true" />
                          <span className="visually-hidden">Delete flight</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pageCount > 1 && (
        <div className="pagination">
          <span className="muted">
            {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)}{' '}
            of {filtered.length}
          </span>
          <div className="pagination-buttons">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <FaChevronLeft aria-hidden="true" />
            </button>
            <span className="pagination-page">
              {currentPage} / {pageCount}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === pageCount}
              aria-label="Next page"
            >
              <FaChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default FlightLog;
