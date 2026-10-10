import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaLongArrowAltRight, FaPlus } from 'react-icons/fa';
import { splitAirport } from '../utils/flightStats';
import { departureDateTime, formatFlightDate, relativeDay } from '../utils/dates';
import './UpcomingFlights.css';

const MAX_SHOWN = 4;

const UpcomingFlights = ({ upcoming }) => {
  const next = [...upcoming]
    .sort((a, b) => departureDateTime(a) - departureDateTime(b))
    .slice(0, MAX_SHOWN);

  return (
    <section className="card upcoming">
      <div className="card-header">
        <div>
          <h2 className="card-title">Upcoming flights</h2>
          <p className="card-subtitle">
            {upcoming.length ? `${upcoming.length} scheduled` : 'Nothing scheduled'}
          </p>
        </div>
        <Link to="/log-flight" className="icon-btn" title="Plan a flight">
          <FaPlus aria-hidden="true" />
          <span className="visually-hidden">Plan a flight</span>
        </Link>
      </div>

      {next.length === 0 ? (
        <div className="upcoming-empty">
          <FaCalendarAlt aria-hidden="true" />
          <p>Plan ahead: add a flight with a future date and it shows up here.</p>
          <Link to="/log-flight" className="btn btn-secondary btn-sm">
            Plan a flight
          </Link>
        </div>
      ) : (
        <ul className="upcoming-list">
          {next.map((log) => (
            <li key={log._id}>
              <Link to={`/log-flight/${log._id}`} className="upcoming-item">
                <span className="upcoming-when">{relativeDay(log)}</span>
                <span className="upcoming-route mono">
                  {splitAirport(log.whereFrom).code}
                  <FaLongArrowAltRight aria-label="to" />
                  {splitAirport(log.destination).code}
                </span>
                <span className="upcoming-meta">
                  {formatFlightDate(log.date, { weekday: 'short', day: 'numeric', month: 'short' })}{' '}
                  · <span className="mono">{log.departureTime}</span> · {log.aircraftType}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {upcoming.length > MAX_SHOWN && (
        <p className="upcoming-more">+{upcoming.length - MAX_SHOWN} more in the flight log</p>
      )}
    </section>
  );
};

export default UpcomingFlights;
