import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaTimesCircle, FaArrowRight } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { getCurrencyAlerts } from '../utils/currency';
import './CurrencyAlerts.css';

// Shown on the dashboard only when a document or recency needs attention.
const CurrencyAlerts = ({ flightLogs }) => {
  const { user } = useAuth();
  const alerts = useMemo(() => getCurrencyAlerts(user, flightLogs), [user, flightLogs]);
  if (alerts.length === 0) return null;

  const serious = alerts.some((a) => a.level === 'danger');
  return (
    <section
      className={`currency-alerts ${serious ? 'is-danger' : 'is-warning'}`}
      aria-label="Currency warnings"
    >
      <ul>
        {alerts.map((alert) => {
          const Icon = alert.level === 'danger' ? FaTimesCircle : FaExclamationTriangle;
          return (
            <li key={alert.text} className={`level-${alert.level}`}>
              <Icon aria-hidden="true" />
              {alert.text}
            </li>
          );
        })}
      </ul>
      <Link to="/currency" className="btn btn-secondary btn-sm">
        Review currency <FaArrowRight aria-hidden="true" />
      </Link>
    </section>
  );
};

export default CurrencyAlerts;
