import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaExclamationCircle } from 'react-icons/fa';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AuthLayout from '../components/AuthLayout';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setUser } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('The passwords don’t match.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/reset-password', { token, password });
      setUser(res.data.user); // the reset signs you in on this device
      showToast('Password updated. Other devices have been signed out.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reset your password. Please try again.'));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      allowSignedIn
      title="Choose a new password"
      subtitle="Use at least 8 characters. You'll be signed out on your other devices."
      footer={
        <>
          Link expired? <Link to="/forgot-password">Send a new one</Link>
        </>
      }
    >
      {!token ? (
        <div className="alert alert-error" role="alert">
          <FaExclamationCircle aria-hidden="true" /> This reset link is incomplete. Open the link
          from the email again, or request a new one.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <div className="alert alert-error" role="alert">
              <FaExclamationCircle aria-hidden="true" /> {error}
            </div>
          )}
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
              autoFocus
            />
          </label>
          <label className="field">
            <span className="field-label">Confirm new password</span>
            <input
              className="input"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? 'Saving…' : 'Update password'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPassword;
