import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlane, FaClock, FaMapMarkerAlt, FaListUl, FaCloudSun, FaPlus } from 'react-icons/fa';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import HoursChart from '../components/HoursChart';
import UpcomingFlights from '../components/UpcomingFlights';
import FlightLog from '../components/FlightLog';
import LogbookTotals from '../components/LogbookTotals';
import CurrencyAlerts from '../components/CurrencyAlerts';
import {
  getTotalFlightHours,
  getMostVisitedDestination,
  getFavoriteAircraftType,
} from '../utils/flightStats';
import { splitByStatus } from '../utils/dates';
import './Dashboard.css';

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const WeatherPill = () => {
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('unavailable');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await api.get('/weather', {
            params: { lat: coords.latitude, lon: coords.longitude },
          });
          setWeather(response.data);
          setStatus('ready');
        } catch {
          setStatus('unavailable');
        }
      },
      () => setStatus('unavailable')
    );
  }, []);

  return (
    <div className="weather-pill" aria-live="polite">
      <FaCloudSun aria-hidden="true" />
      {status === 'loading' && <span className="muted">Checking weather…</span>}
      {status === 'unavailable' && <span className="muted">Weather unavailable</span>}
      {status === 'ready' && (
        <span>
          <strong>{Math.round(weather.tempC)}°C</strong> {weather.condition}
          {weather.location && <span className="muted"> · {weather.location}</span>}
        </span>
      )}
    </div>
  );
};

const Dashboard = ({ flightLogs, setFlightLogs }) => {
  const { user } = useAuth();
  // Stats and the chart only count flights that have actually been flown.
  const { completed, upcoming } = useMemo(() => splitByStatus(flightLogs), [flightLogs]);

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">
            {greeting()}, {user.firstName}
          </h1>
          <p className="page-subtitle">Here&apos;s an overview of your flying.</p>
        </div>
        <div className="page-actions">
          <WeatherPill />
          <Link to="/log-flight" className="btn btn-primary">
            <FaPlus aria-hidden="true" /> Log flight
          </Link>
        </div>
      </header>

      <CurrencyAlerts flightLogs={flightLogs} />

      <section className="stats-grid" aria-label="Flight statistics">
        <StatCard
          label="Flight hours"
          value={getTotalFlightHours(completed)}
          icon={<FaClock />}
          tone="amber"
          hint="Block time, completed flights"
        />
        <StatCard
          label="Completed flights"
          value={completed.length}
          icon={<FaListUl />}
          hint={upcoming.length ? `+${upcoming.length} upcoming` : 'All time'}
        />
        <StatCard
          label="Top destination"
          value={getMostVisitedDestination(completed) || '—'}
          icon={<FaMapMarkerAlt />}
          tone="success"
          hint="Most frequent arrival"
        />
        <StatCard
          label="Top aircraft"
          value={getFavoriteAircraftType(completed) || '—'}
          icon={<FaPlane />}
          hint="Most flown type"
        />
      </section>

      <div className="insights-grid">
        <HoursChart flightLogs={completed} />
        <UpcomingFlights upcoming={upcoming} />
      </div>

      <LogbookTotals flightLogs={completed} />

      <FlightLog flightLogs={flightLogs} setFlightLogs={setFlightLogs} />
    </>
  );
};

export default Dashboard;
