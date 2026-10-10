import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FaThLarge, FaPlus, FaChartBar, FaUserCheck, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import Avatar from './Avatar';
import VerifyEmailBanner from './VerifyEmailBanner';
import './AppLayout.css';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: FaThLarge },
  { to: '/log-flight', label: 'Log flight', icon: FaPlus },
  { to: '/analytics', label: 'Analytics', icon: FaChartBar },
  { to: '/currency', label: 'Currency', icon: FaUserCheck },
  { to: '/profile', label: 'Profile', icon: FaUser },
];

// Shell for signed-in pages: sidebar on desktop, top bar on small screens.
const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/dashboard" className="sidebar-brand" aria-label="SkyLog dashboard">
          <Logo size={30} />
        </Link>

        <nav className="sidebar-nav" aria-label="Main">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <Avatar user={user} size={36} />
          <div className="sidebar-user-text">
            <span className="sidebar-user-name">
              {user?.firstName} {user?.lastName}
            </span>
            <span className="sidebar-user-email">{user?.email}</span>
          </div>
          <button type="button" className="icon-btn" onClick={handleLogout} title="Log out">
            <FaSignOutAlt aria-hidden="true" />
            <span className="visually-hidden">Log out</span>
          </button>
        </div>
      </aside>

      <main className="app-main">
        <div className="app-content">
          <VerifyEmailBanner />
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
