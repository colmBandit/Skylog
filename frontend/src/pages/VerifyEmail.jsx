import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { user, setUser } = useAuth();
  const [state, setState] = useState({ status: 'checking', message: '' });
  // The token works once; StrictMode runs effects twice in development, so guard the call.
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    if (!token) {
      setState({ status: 'error', message: 'This confirmation link is incomplete.' });
      return;
    }
    api
      .post('/auth/verify-email', { token })
      .then((res) => {
        setState({ status: 'success', message: 'Your email address is confirmed.' });
        // Update the signed-in user if this is their account
        setUser((current) =>
          current && current._id === res.data.user._id ? res.data.user : current
        );
      })
      .catch((err) =>
        setState({
          status: 'error',
          message: getErrorMessage(err, 'This confirmation link is invalid or has expired.'),
        })
      );
  }, [token, setUser]);

  const icons = { checking: FaSpinner, success: FaCheckCircle, error: FaTimesCircle };
  const Icon = icons[state.status];

  return (
    <AuthLayout allowSignedIn title="Email confirmation" subtitle="">
      <div className={`auth-result status-${state.status}`} role="status">
        <Icon aria-hidden="true" className={state.status === 'checking' ? 'spin' : undefined} />
        <p>{state.status === 'checking' ? 'Confirming your email…' : state.message}</p>
        {state.status === 'error' && (
          <p className="muted">
            {user
              ? 'You can send a new link from the banner at the top of your dashboard.'
              : 'Sign in to send yourself a new link.'}
          </p>
        )}
        {state.status !== 'checking' && (
          <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary">
            {user ? 'Go to dashboard' : 'Sign in'}
          </Link>
        )}
      </div>
    </AuthLayout>
  );
};

export default VerifyEmail;
