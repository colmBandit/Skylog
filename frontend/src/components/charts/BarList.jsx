import { useState } from 'react';
import { SERIES_COLORS } from '../../utils/chart';
import { formatHM } from '../../utils/logbook';
import './BarList.css';

/**
 * Horizontal bars, largest first, with the value at each bar's tip.
 * items: [{ label, minutes, flights }]
 */
const BarList = ({ items, caption, emptyText = 'Nothing to show for this period.' }) => {
  const [active, setActive] = useState(null);
  if (!items.length) return <p className="bar-list-empty">{emptyText}</p>;
  const max = Math.max(...items.map((i) => i.minutes), 1);

  return (
    <div className="bar-list">
      <ul>
        {items.map((item) => (
          <li
            key={item.label}
            className={active === item.label ? 'active' : ''}
            tabIndex={0}
            aria-label={`${item.label}: ${formatHM(item.minutes)} over ${item.flights} flight${item.flights === 1 ? '' : 's'}`}
            onPointerEnter={() => setActive(item.label)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(item.label)}
            onBlur={() => setActive(null)}
          >
            <span className="bar-list-label" title={item.label}>
              {item.label}
            </span>
            <span className="bar-list-track">
              {/* every bar shares one scale; the value label sits just past the bar's end */}
              <span className="bar-list-area">
                <span
                  className="bar-list-bar"
                  style={{
                    width: `${(item.minutes / max) * 100}%`,
                    background: SERIES_COLORS.primary,
                  }}
                />
                <span
                  className="bar-list-value mono"
                  style={{ left: `calc(${(item.minutes / max) * 100}% + 8px)` }}
                >
                  {formatHM(item.minutes)}
                </span>
              </span>
              {active === item.label && (
                <span className="chart-tooltip bar-list-tooltip">
                  <span className="chart-tooltip-row">
                    <strong className="mono">{formatHM(item.minutes)}</strong>
                    <span>
                      {item.flights} flight{item.flights === 1 ? '' : 's'} · avg{' '}
                      {formatHM(item.minutes / item.flights)}
                    </span>
                  </span>
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {/* hidden wrapper clips the table: a <table> won't shrink to 1px on its own */}
      <div className="visually-hidden">
        <table>
          <caption>{caption}</caption>
          <tbody>
            {items.map((item) => (
              <tr key={item.label}>
                <th scope="row">{item.label}</th>
                <td>{formatHM(item.minutes)}</td>
                <td>{item.flights} flights</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BarList;
