import { useState } from 'react';
import { FaEnvelope, FaTimes } from 'react-icons/fa';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './VerifyEmailBanner.css';

// Reminder for accounts whose email isn't confirmed yet. Doesn't block anything.
const VerifyEmailBanner = () => {
  const { user } = useAuth();
  const showToast = useToast();
  const [sending, setSending] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (!user || user.emailVerified || dismissed) return null;

  const resend = async () => {
    setSending(true);
    try {
      const res = await api.post('/auth/resend-verification');
      showToast(res.data.message);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not send the email. Please try again.'), 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="verify-banner" role="status">
      <FaEnvelope aria-hidden="true" className="verify-banner-icon" />
      <p>
        Please confirm your email address. We sent a link to <strong>{user.email}</strong>.
      </p>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={resend}
        disabled={sending}
      >
        {sending ? 'Sending…' : 'Resend email'}
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
      >
        <FaTimes aria-hidden="true" />
      </button>
    </div>
  );
};

export default VerifyEmailBanner;
