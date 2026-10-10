import { Link, Navigate } from 'react-router-dom';
import { FaArrowLeft, FaCheck } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import '../pages/Auth.css';

const HIGHLIGHTS = [
  'Log flights in seconds, from any device',
  'Hours, routes and aircraft tallied automatically',
  'Export your logbook to PDF anytime',
];

// Split-screen shell shared by the sign-in, sign-up and account-recovery pages.
// Signed-in users are sent to the dashboard unless the page allows them (email links).
const AuthLayout = ({ title, subtitle, children, footer, allowSignedIn = false }) => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user && !allowSignedIn) return <Navigate to="/dashboard" replace />;

  return (
    <div className="auth-page">
      <div className="auth-form-side">
        <div className="auth-top">
          <Link to="/" aria-label="SkyLog home">
            <Logo size={30} />
          </Link>
          <Link to="/" className="auth-back">
            <FaArrowLeft aria-hidden="true" /> Home
          </Link>
        </div>

        <div className="auth-form-wrap">
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          {footer && <p className="auth-footer">{footer}</p>}
        </div>
      </div>

      <aside className="auth-visual" aria-hidden="true">
        <div className="auth-visual-inner">
          <svg className="auth-flightpath" viewBox="0 0 400 220" fill="none">
            <path
              d="M10 200 C 120 200, 160 40, 390 20"
              stroke="url(#authPath)"
              strokeWidth="2"
              strokeDasharray="6 8"
            />
            <circle cx="10" cy="200" r="5" fill="#38bdf8" />
            <circle cx="390" cy="20" r="5" fill="#fbbf24" />
            <defs>
              <linearGradient id="authPath" x1="0" y1="200" x2="400" y2="20">
                <stop stopColor="#38bdf8" />
                <stop offset="1" stopColor="#fbbf24" />
              </linearGradient>
            </defs>
          </svg>
          <div className="auth-route mono">
            <span>WIL</span>
            <span className="auth-route-line" />
            <span>NYK</span>
          </div>
          <h2>Your logbook, cleared for takeoff.</h2>
          <ul>
            {HIGHLIGHTS.map((item) => (
              <li key={item}>
                <FaCheck /> {item}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
};

export default AuthLayout;
