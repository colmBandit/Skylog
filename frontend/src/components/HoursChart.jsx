import { useMemo, useState } from 'react';
import { getHoursByMonth } from '../utils/flightStats';
import './HoursChart.css';

// Axis ticks on a clean 1 / 2 / 5 x 10^n step (0, 2, 4, 6 rather than 0, 1.3, 2.5...).
const niceTicks = (peak, target = 4) => {
  const raw = Math.max(peak, 1) / target;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((s) => s * magnitude).find((s) => s >= raw);
  const count = Math.ceil(Math.max(peak, 1) / step);
  return Array.from({ length: count + 1 }, (_, i) => +(i * step).toFixed(6));
};

const formatHours = (h) => (Number.isInteger(h) || h >= 10 ? h.toFixed(0) : h.toFixed(1));

// Hours flown per month for the last 12 months (completed flights only).
const HoursChart = ({ flightLogs }) => {
  const months = useMemo(() => getHoursByMonth(flightLogs, 12), [flightLogs]);
  const [active, setActive] = useState(null);

  const total = months.reduce((sum, m) => sum + m.hours, 0);
  const peak = months.reduce((best, m) => (m.hours > best.hours ? m : best), months[0]);
  const ticks = niceTicks(peak.hours);
  const max = ticks[ticks.length - 1];

  return (
    <section className="card hours-chart">
      <div className="card-header">
        <div>
          <h2 className="card-title">Flight hours</h2>
          <p className="card-subtitle">Last 12 months · {total.toFixed(2)} h total</p>
        </div>
      </div>

      {total === 0 ? (
        <p className="hours-chart-empty">No completed flights in the last 12 months yet.</p>
      ) : (
        <div className="hours-chart-plot">
          <div className="hours-chart-grid" aria-hidden="true">
            {ticks.map((tick) => (
              <div
                key={tick}
                className="hours-chart-tick"
                style={{ bottom: `${(tick / max) * 100}%` }}
              >
                <span>{formatHours(tick)}</span>
              </div>
            ))}
          </div>

          <div className="hours-chart-bars">
            {months.map((m) => {
              const height = (m.hours / max) * 100;
              const isPeak = m === peak && m.hours > 0;
              return (
                <div
                  key={m.key}
                  className={`hours-chart-col${active === m.key ? ' active' : ''}`}
                  tabIndex={0}
                  role="img"
                  aria-label={`${m.longLabel}: ${m.hours.toFixed(1)} hours, ${m.flights} ${m.flights === 1 ? 'flight' : 'flights'}`}
                  onPointerEnter={() => setActive(m.key)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(m.key)}
                  onBlur={() => setActive(null)}
                >
                  <div className="hours-chart-track">
                    {m.hours > 0 && (
                      <div className="hours-chart-bar" style={{ height: `${height}%` }} />
                    )}
                    {isPeak && (
                      <span className="hours-chart-peak" style={{ bottom: `${height}%` }}>
                        {formatHours(m.hours)} h
                      </span>
                    )}
                    {active === m.key && (
                      <div className="hours-chart-tooltip" style={{ bottom: `${height}%` }}>
                        <strong>{m.hours.toFixed(1)} h</strong>
                        <span>
                          {m.longLabel} · {m.flights} {m.flights === 1 ? 'flight' : 'flights'}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="hours-chart-label">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Same data as a table for screen readers */}
      <table className="visually-hidden">
        <caption>Flight hours per month, last 12 months</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>Hours</th>
            <th>Flights</th>
          </tr>
        </thead>
        <tbody>
          {months.map((m) => (
            <tr key={m.key}>
              <td>{m.longLabel}</td>
              <td>{m.hours.toFixed(1)}</td>
              <td>{m.flights}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default HoursChart;
