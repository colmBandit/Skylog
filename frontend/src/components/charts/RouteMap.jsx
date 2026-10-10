import { useEffect, useRef, useState } from 'react';
import { SERIES_COLORS } from '../../utils/chart';
import { formatHM } from '../../utils/logbook';
import './RouteMap.css';

const HEIGHT = 300;
const PAD = 44;

// Width of an element, kept up to date as it resizes (so labels stay at real pixel sizes).
const useWidth = () => {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
};

// Equirectangular projection fitted to the airports, longitude scaled by cos(latitude)
// so distances look right this close to the equator and further out.
const makeProjection = (airports, width) => {
  const lats = airports.map((a) => a.lat);
  const lons = airports.map((a) => a.lon);
  const midLat = ((Math.min(...lats) + Math.max(...lats)) / 2) * (Math.PI / 180);
  const kx = Math.cos(midLat);
  const spanX = Math.max((Math.max(...lons) - Math.min(...lons)) * kx, 0.5);
  const spanY = Math.max(Math.max(...lats) - Math.min(...lats), 0.5);
  const scale = Math.min((width - PAD * 2) / spanX, (HEIGHT - PAD * 2) / spanY);
  const offX = (width - spanX * scale) / 2;
  const offY = (HEIGHT - spanY * scale) / 2;
  const minLon = Math.min(...lons);
  const maxLat = Math.max(...lats);
  return (lat, lon) => [offX + (lon - minLon) * kx * scale, offY + (maxLat - lat) * scale];
};

const RouteMap = ({ routes, airports, unmapped }) => {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);

  // The measured container renders in every state, so switching periods never leaves it unmeasured.
  if (!airports.length) {
    return (
      <div className="route-map" ref={ref}>
        <p className="route-map-empty">
          No routes between known airports in this period.
          {unmapped > 0 &&
            ` ${unmapped} route${unmapped === 1 ? '' : 's'} use airports without map coordinates.`}
        </p>
      </div>
    );
  }

  const project = width ? makeProjection(airports, width) : null;
  const points = Object.fromEntries(
    airports.map((a) => [a.code, project ? project(a.lat, a.lon) : [0, 0]])
  );
  const maxFlights = Math.max(...routes.map((r) => r.flights));

  // Labels go on the right; when that would collide with a nearby label (e.g. NBO and WIL,
  // ~11 km apart), flip to the left and lift it so the two never overlap.
  const placed = [];
  const labels = {};
  for (const a of [...airports].sort((x, y) => points[x.code][0] - points[y.code][0])) {
    const [x, y] = points[a.code];
    const crowded = placed.some(([px, py]) => Math.abs(py - y) < 18 && Math.abs(x - px) < 52);
    labels[a.code] = crowded ? { side: 'left', dy: -9 } : { side: 'right', dy: 4 };
    placed.push([x, y]);
  }

  const activeRoute = routes.find((r) => r.label === active);
  let tooltipPos = null;
  if (activeRoute && project) {
    const [a, b] = activeRoute.label.split('–').map((c) => points[c]);
    tooltipPos = { left: (a[0] + b[0]) / 2, top: (a[1] + b[1]) / 2 };
  }

  return (
    <div className="route-map" ref={ref}>
      {project && (
        <svg width={width} height={HEIGHT} role="group" aria-label="Map of routes flown">
          {routes.map((r) => {
            const [from, to] = r.label.split('–');
            const [x1, y1] = points[from];
            const [x2, y2] = points[to];
            const strokeWidth = 2 + (r.flights / maxFlights) * 3;
            const isActive = active === r.label;
            return (
              <g
                key={r.label}
                className={`route${isActive ? ' active' : ''}${active && !isActive ? ' dimmed' : ''}`}
                tabIndex={0}
                role="img"
                aria-label={`${from} to ${to}: ${r.flights} flight${r.flights === 1 ? '' : 's'}, ${formatHM(r.minutes)}`}
                onPointerEnter={() => setActive(r.label)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(r.label)}
                onBlur={() => setActive(null)}
              >
                {/* wide invisible stroke = a hit target bigger than the line */}
                <line x1={x1} y1={y1} x2={x2} y2={y2} className="route-hit" />
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={SERIES_COLORS.primary}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  className="route-line"
                />
              </g>
            );
          })}

          {airports.map((a) => {
            const [x, y] = points[a.code];
            const { side, dy } = labels[a.code];
            const right = side === 'right';
            return (
              <g key={a.code} className="airport" aria-hidden="true">
                <circle cx={x} cy={y} r={5} className="airport-dot" />
                <text x={right ? x + 10 : x - 10} y={y + dy} textAnchor={right ? 'start' : 'end'}>
                  {a.code}
                </text>
              </g>
            );
          })}
        </svg>
      )}

      {activeRoute && tooltipPos && (
        <div className="chart-tooltip route-map-tooltip" style={tooltipPos}>
          <span className="chart-tooltip-title mono">{activeRoute.label}</span>
          <span className="chart-tooltip-row">
            <strong className="mono">{formatHM(activeRoute.minutes)}</strong>
            <span>
              {activeRoute.flights} flight{activeRoute.flights === 1 ? '' : 's'}
            </span>
          </span>
        </div>
      )}

      <p className="route-map-note">
        Schematic map; line thickness shows how often you fly a route.
        {unmapped > 0 &&
          ` ${unmapped} route${unmapped === 1 ? '' : 's'} with airports not in the map database ${unmapped === 1 ? 'is' : 'are'} listed in the table only.`}
      </p>
    </div>
  );
};

export default RouteMap;
