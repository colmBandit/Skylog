import { useState } from 'react';
import { FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import api, { getErrorMessage } from '../api/client';

const EMPTY = { name: '', email: '', message: '', website: '' };

const ContactForm = () => {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'sending', message: '' });
    try {
      const res = await api.post('/contact', form);
      setStatus({ type: 'sent', message: res.data.message });
      setForm(EMPTY);
    } catch (err) {
      setStatus({
        type: 'error',
        message: getErrorMessage(err, 'Your message could not be sent. Please try again.'),
      });
    }
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      {status.type === 'sent' && (
        <div className="alert alert-success" role="status">
          <FaCheckCircle aria-hidden="true" /> {status.message}
        </div>
      )}
      {status.type === 'error' && (
        <div className="alert alert-error" role="alert">
          <FaExclamationCircle aria-hidden="true" /> {status.message}
        </div>
      )}
      <div className="form-grid">
        <label className="field">
          <span className="field-label">Your name</span>
          <input
            className="input"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={form.name}
            onChange={update('name')}
            required
          />
        </label>
        <label className="field">
          <span className="field-label">Your email</span>
          <input
            className="input"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            required
          />
        </label>
        <label className="field span-2">
          <span className="field-label">Your message</span>
          <textarea
            className="input"
            minLength={10}
            maxLength={5000}
            value={form.message}
            onChange={update('message')}
            required
          ></textarea>
        </label>
        {/* Spam trap: hidden from people, bots fill it in */}
        <label className="contact-trap" aria-hidden="true">
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={update('website')}
          />
        </label>
      </div>
      <button type="submit" className="btn btn-primary" disabled={status.type === 'sending'}>
        {status.type === 'sending' ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
};

export default ContactForm;
