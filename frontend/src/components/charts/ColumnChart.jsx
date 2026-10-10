import { useState } from 'react';
import { niceTicks, formatHours } from '../../utils/chart';
import { formatHM } from '../../utils/logbook';
import './ColumnChart.css';

/**
 * Columns per bucket for one or two series (e.g. this period vs the previous one).
 * buckets: [{ key, label, longLabel, [series.key]: minutes }]
 * series:  [{ key, label, color }]
 */
const ColumnChart = ({ buckets, series, caption }) => {
  const [active, setActive] = useState(null);
  const peakHours = Math.max(0, ...buckets.flatMap((b) => series.map((s) => b[s.key] / 60)));
  const ticks = niceTicks(peakHours);
  const max = ticks[ticks.length - 1];
  const primary = series[0];
  const peakBucket = buckets.reduce(
    (best, b) => (b[primary.key] > (best?.[primary.key] ?? 0) ? b : best),
    null
  );

  return (
    <div className="col-chart">
      {series.length > 1 && (
        <ul className="chart-legend">
          {series.map((s) => (
            <li key={s.key}>
              <span className="chart-swatch" style={{ background: s.color }} aria-hidden="true" />
              {s.label}
            </li>
          ))}
        </ul>
      )}

      <div className="col-chart-plot">
        <div className="col-chart-grid" aria-hidden="true">
          {ticks.map((tick) => (
            <div key={tick} className="col-chart-tick" style={{ bottom: `${(tick / max) * 100}%` }}>
              <span>{formatHours(tick)}</span>
            </div>
          ))}
        </div>

        <div
          className="col-chart-groups"
          style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }}
        >
          {buckets.map((b) => {
            const description = series.map((s) => `${s.label} ${formatHM(b[s.key])}`).join(', ');
            return (
              <div
                key={b.key}
                className={`col-chart-group${active === b.key ? ' active' : ''}`}
                tabIndex={0}
                role="img"
                aria-label={`${b.longLabel}: ${description}`}
                onPointerEnter={() => setActive(b.key)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(b.key)}
                onBlur={() => setActive(null)}
              >
                <div className="col-chart-track">
                  {series.map((s) => (
                    <div key={s.key} className="col-chart-slot">
                      {b[s.key] > 0 && (
                        <div
                          className="col-chart-bar"
                          style={{ height: `${(b[s.key] / 60 / max) * 100}%`, background: s.color }}
                        />
                      )}
                    </div>
                  ))}
                  {b === peakBucket && b[primary.key] > 0 && active !== b.key && (
                    <span
                      className="col-chart-peak"
                      style={{ bottom: `${(b[primary.key] / 60 / max) * 100}%` }}
                    >
                      {formatHM(b[primary.key])}
                    </span>
                  )}
                  {active === b.key && (
                    <div className="chart-tooltip col-chart-tooltip">
                      <span className="chart-tooltip-title">{b.longLabel}</span>
                      {series.map((s) => (
                        <span key={s.key} className="chart-tooltip-row">
                          <i style={{ background: s.color }} aria-hidden="true" />
                          <strong className="mono">{formatHM(b[s.key])}</strong>
                          <span>{s.label}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="col-chart-label">{b.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* hidden wrapper clips the table: a <table> won't shrink to 1px on its own */}
      <div className="visually-hidden">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th>Period</th>
              {series.map((s) => (
                <th key={s.key}>{s.label} (h:mm)</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {buckets.map((b) => (
              <tr key={b.key}>
                <td>{b.longLabel}</td>
                {series.map((s) => (
                  <td key={s.key}>{formatHM(b[s.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ColumnChart;
