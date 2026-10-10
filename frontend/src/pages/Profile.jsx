import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaCamera,
  FaExclamationCircle,
  FaCheckCircle,
  FaListUl,
  FaClock,
  FaMapMarkerAlt,
  FaPlane,
} from 'react-icons/fa';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import StatCard from '../components/StatCard';
import {
  getTotalFlightHours,
  getMostVisitedDestination,
  getFavoriteAircraftType,
} from '../utils/flightStats';
import { splitByStatus } from '../utils/dates';
import './Profile.css';

const MAX_PICTURE_BYTES = 1024 * 1024;

const Message = ({ message }) => {
  if (!message) return null;
  const Icon = message.type === 'error' ? FaExclamationCircle : FaCheckCircle;
  return (
    <div className={`alert alert-${message.type}`} role="status">
      <Icon aria-hidden="true" /> {message.text}
    </div>
  );
};

const Profile = ({ flightLogs }) => {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  // A newly chosen photo is previewed here until the user saves or cancels it.
  const [pendingPicture, setPendingPicture] = useState(null);
  const [pictureMessage, setPictureMessage] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState(null);

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    e.target.value = ''; // allow re-selecting the same file
    if (!file) return;
    if (file.size > MAX_PICTURE_BYTES) {
      setPictureMessage({ type: 'error', text: 'Image must be smaller than 1MB.' });
      return;
    }
    setPictureMessage(null);
    const reader = new FileReader();
    reader.onload = () => setPendingPicture(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveProfilePicture = async () => {
    try {
      const response = await api.put('/users/me/profile-picture', {
        profilePicture: pendingPicture,
      });
      setUser(response.data.user);
      setPendingPicture(null);
      setPictureMessage({ type: 'success', text: 'Profile photo updated.' });
    } catch (error) {
      setPictureMessage({
        type: 'error',
        text: getErrorMessage(error, 'Failed to update profile picture.'),
      });
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    try {
      await api.put('/users/me/password', { currentPassword, password });
      setPasswordMessage({ type: 'success', text: 'Password updated successfully.' });
      setCurrentPassword('');
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      setPasswordMessage({
        type: 'error',
        text: getErrorMessage(error, 'Failed to update password.'),
      });
    }
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );
    if (!confirmDelete) return;

    try {
      await api.delete('/users/me');
      await logout();
      navigate('/');
    } catch (error) {
      alert(getErrorMessage(error, 'Failed to delete account. Please try again.'));
    }
  };

  if (!user) return null;

  const { completed } = splitByStatus(flightLogs);

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : null;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-subtitle">Manage your account and see your flying at a glance.</p>
        </div>
      </header>

      <div className="profile-layout">
        <div className="profile-column">
          <section className="card identity-card">
            <div className="identity-banner" aria-hidden="true" />
            <div className="identity-avatar">
              <Avatar user={user} src={pendingPicture ?? undefined} size={96} />
            </div>
            <h2 className="identity-name">
              {user.firstName} {user.lastName}
            </h2>
            <p className="identity-handle mono">@{user.username}</p>

            <dl className="identity-details">
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Email status</dt>
                <dd>
                  {user.emailVerified ? (
                    <span className="badge badge-success">
                      <FaCheckCircle aria-hidden="true" /> Confirmed
                    </span>
                  ) : (
                    <span className="badge badge-amber">Not confirmed</span>
                  )}
                </dd>
              </div>
              {memberSince && (
                <div>
                  <dt>Member since</dt>
                  <dd>{memberSince}</dd>
                </div>
              )}
            </dl>

            <div className="identity-actions">
              {pendingPicture ? (
                <>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setPendingPicture(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={handleSaveProfilePicture}
                  >
                    Save photo
                  </button>
                </>
              ) : (
                <label className="btn btn-secondary btn-sm">
                  <FaCamera aria-hidden="true" /> Change photo
                  <input
                    type="file"
                    className="visually-hidden"
                    accept="image/png,image/jpeg,image/gif,image/webp"
                    onChange={handleProfilePictureChange}
                  />
                </label>
              )}
            </div>
            <Message message={pictureMessage} />
          </section>
        </div>

        <div className="profile-column">
          <section className="profile-stats" aria-label="Your statistics">
            <StatCard label="Completed flights" value={completed.length} icon={<FaListUl />} />
            <StatCard
              label="Flight hours"
              value={getTotalFlightHours(completed)}
              icon={<FaClock />}
              tone="amber"
            />
            <StatCard
              label="Top destination"
              value={getMostVisitedDestination(completed) || '—'}
              icon={<FaMapMarkerAlt />}
              tone="success"
            />
            <StatCard
              label="Top aircraft"
              value={getFavoriteAircraftType(completed) || '—'}
              icon={<FaPlane />}
            />
          </section>

          <form className="card" onSubmit={handleSavePassword}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Change password</h2>
                <p className="card-subtitle">Use at least 8 characters.</p>
              </div>
            </div>
            {/* lets password managers attach the new password to the right account */}
            <input
              type="text"
              name="username"
              autoComplete="username"
              value={user.username}
              readOnly
              hidden
            />
            <div className="form-grid">
              <label className="field span-2">
                <span className="field-label">Current password</span>
                <input
                  className="input"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span className="field-label">New password</span>
                <input
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span className="field-label">Confirm new password</span>
                <input
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </label>
            </div>
            <div className="password-footer">
              <Message message={passwordMessage} />
              <button type="submit" className="btn btn-primary">
                Update password
              </button>
            </div>
          </form>

          <section className="card danger-zone">
            <div>
              <h2 className="card-title">Delete account</h2>
              <p className="card-subtitle">
                Permanently removes your account and every flight you&apos;ve logged.
              </p>
            </div>
            <button type="button" className="btn btn-danger" onClick={handleDeleteAccount}>
              Delete account
            </button>
          </section>
        </div>
      </div>
    </>
  );
};

export default Profile;
