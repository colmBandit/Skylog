import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaExclamationCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import AuthLayout from '../components/AuthLayout';

const Register = () => {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register, login } = useAuth();

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      // Sign straight in rather than making the user type their details again.
      await login(form.username, form.password);
      navigate('/dashboard');
    } catch (error) {
      setError(getErrorMessage(error, 'Registration failed. Please try again.'));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start your digital logbook. It's free."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form onSubmit={handleRegister} className="auth-form">
        {error && (
          <div className="alert alert-error" role="alert">
            <FaExclamationCircle aria-hidden="true" /> {error}
          </div>
        )}
        <div className="form-grid">
          <label className="field">
            <span className="field-label">First name</span>
            <input
              className="input"
              type="text"
              autoComplete="given-name"
              value={form.firstName}
              onChange={update('firstName')}
              required
              autoFocus
            />
          </label>
          <label className="field">
            <span className="field-label">Last name</span>
            <input
              className="input"
              type="text"
              autoComplete="family-name"
              value={form.lastName}
              onChange={update('lastName')}
              required
            />
          </label>
        </div>
        <label className="field">
          <span className="field-label">Username</span>
          <input
            className="input"
            type="text"
            autoComplete="username"
            minLength={3}
            value={form.username}
            onChange={update('username')}
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input
            className="input"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            minLength={8}
            placeholder="At least 8 characters"
            value={form.password}
            onChange={update('password')}
            required
          />
        </label>
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Register;
