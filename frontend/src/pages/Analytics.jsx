import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowUp, FaArrowDown, FaChartBar, FaPlus, FaLongArrowAltRight } from 'react-icons/fa';
import ColumnChart from '../components/charts/ColumnChart';
import BarList from '../components/charts/BarList';
import RouteMap from '../components/charts/RouteMap';
import { getAnalytics, PERIODS } from '../utils/analytics';
import { formatHM } from '../utils/logbook';
import { formatFlightDate } from '../utils/dates';
import { splitAirport } from '../utils/flightStats';
import { SERIES_COLORS } from '../utils/chart';
import './Analytics.css';

// "▲ 12% vs Previous 12 months" — more flying reads as positive, less as neutral.
const Delta = ({ current, previous, label }) => {
  if (previous === null || previous === undefined) return null;
  if (previous === 0) {
    return current > 0 ? <span className="kpi-delta up">New vs {label}</span> : null;
  }
  const change = Math.round(((current - previous) / previous) * 100);
  if (change === 0) return <span className="kpi-delta">Same as {label}</span>;
  const Icon = change > 0 ? FaArrowUp : FaArrowDown;
  return (
    <span className={`kpi-delta ${change > 0 ? 'up' : 'down'}`}>
      <Icon aria-hidden="true" /> {Math.abs(change)}%{' '}
      <span className="visually-hidden">{change > 0 ? 'more' : 'less'} than</span>
      <span aria-hidden="true">vs</span> {label}
    </span>
  );
};

const Kpi = ({ label, value, children }) => (
  <div className="kpi">
    <span className="kpi-label">{label}</span>
    <span className="kpi-value">{value}</span>
    {children}
  </div>
);

const Analytics = ({ flightLogs }) => {
  const [period, setPeriod] = useState('12m');
  const data = useMemo(() => getAnalytics(flightLogs, period), [flightLogs, period]);
  const { kpis, previousKpis: prev, period: p } = data;
  const prevLabel = p.previousLabel?.toLowerCase() ?? '';

  const series = [{ key: 'current', label: p.currentLabel, color: SERIES_COLORS.primary }];
  if (data.hasPrevious) {
    series.push({ key: 'previous', label: p.previousLabel, color: SERIES_COLORS.comparison });
  }

  const longest = kpis.longest;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">How, where and what you fly. Completed flights only.</p>
        </div>
      </header>

      {/* Filters: one row, above everything they scope */}
      <div className="segmented analytics-periods" role="group" aria-label="Time period">
        {PERIODS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={period === opt.value ? 'active' : ''}
            aria-pressed={period === opt.value}
            onClick={() => setPeriod(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {kpis.flights === 0 ? (
        <section className="card analytics-empty">
          <FaChartBar aria-hidden="true" />
          <h2>No completed flights in this period</h2>
          <p className="muted">
            Pick a longer period, or log a flight to start building your stats.
          </p>
          <Link to="/log-flight" className="btn btn-primary">
            <FaPlus aria-hidden="true" /> Log a flight
          </Link>
        </section>
      ) : (
        <>
          <section className="kpi-grid" aria-label="Key figures">
            <Kpi label="Flight time" value={<span className="mono">{formatHM(kpis.total)}</span>}>
              <Delta current={kpis.total} previous={prev?.total} label={prevLabel} />
            </Kpi>
            <Kpi label="Flights" value={kpis.flights}>
              <Delta current={kpis.flights} previous={prev?.flights} label={prevLabel} />
            </Kpi>
            <Kpi
              label="Average flight"
              value={<span className="mono">{formatHM(kpis.average)}</span>}
            />
            <Kpi
              label="Longest flight"
              value={<span className="mono">{formatHM(kpis.longestMinutes)}</span>}
            >
              {longest && (
                <span className="kpi-hint mono">
                  {splitAirport(longest.whereFrom).code} → {splitAirport(longest.destination).code}{' '}
                  ·{' '}
                  {formatFlightDate(longest.date, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              )}
            </Kpi>
            <Kpi label="Airports visited" value={kpis.airports} />
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Flight time by {period === 'all' ? 'year' : 'month'}</h2>
                <p className="card-subtitle">
                  Hours flown{data.hasPrevious ? `, compared with ${prevLabel}` : ''}
                </p>
              </div>
            </div>
            <ColumnChart
              buckets={data.series}
              series={series}
              caption={`Flight time by ${period === 'all' ? 'year' : 'month'}`}
            />
          </section>

          <div className="analytics-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">By aircraft type</h2>
                  <p className="card-subtitle">Flight time per type</p>
                </div>
              </div>
              <BarList items={data.byType} caption="Flight time by aircraft type" />
            </section>
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">By role</h2>
                  <p className="card-subtitle">Flight time per role on board</p>
                </div>
              </div>
              <BarList items={data.byRole} caption="Flight time by role" />
            </section>
          </div>

          <section className="card routes-card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Routes</h2>
                <p className="card-subtitle">
                  {data.routes.length} route{data.routes.length === 1 ? '' : 's'} · both directions
                  counted together
                </p>
              </div>
            </div>
            <div className="routes-layout">
              <RouteMap
                routes={data.map.routes}
                airports={data.map.airports}
                unmapped={data.map.unmapped}
              />
              <div className="table-wrap">
                <table className="routes-table">
                  <thead>
                    <tr>
                      <th>Route</th>
                      <th>Flights</th>
                      <th>Time</th>
                      <th>Last flown</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.routes.slice(0, 8).map((r) => {
                      const [a, b] = r.label.split('–');
                      return (
                        <tr key={r.label}>
                          <td className="mono route-cell">
                            {a} <FaLongArrowAltRight aria-label="and" /> {b}
                          </td>
                          <td className="mono">{r.flights}</td>
                          <td className="mono">{formatHM(r.minutes)}</td>
                          <td className="muted">
                            {/* year only when it isn't this year, to keep the column narrow */}
                            {formatFlightDate(r.last, {
                              day: 'numeric',
                              month: 'short',
                              ...(new Date(r.last).getUTCFullYear() !==
                                new Date().getFullYear() && {
                                year: 'numeric',
                              }),
                            })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {data.routes.length > 8 && (
                  <p className="routes-more">+{data.routes.length - 8} more routes</p>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </>
  );
};

export default Analytics;
