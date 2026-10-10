import { useMemo, useState } from 'react';
import {
  FaPlus,
  FaPen,
  FaTrashAlt,
  FaIdCard,
  FaHeartbeat,
  FaCertificate,
  FaFileAlt,
  FaInfoCircle,
  FaExclamationCircle,
} from 'react-icons/fa';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import { formatFlightDate, toDateKey } from '../utils/dates';
import {
  getRecency,
  documentStatus,
  documentKindLabel,
  describeDays,
  DOCUMENT_KINDS,
  RECENCY_DAYS,
  REQUIRED_LANDINGS,
} from '../utils/currency';
import './Currency.css';

const KIND_ICONS = {
  licence: FaIdCard,
  medical: FaHeartbeat,
  rating: FaCertificate,
  other: FaFileAlt,
};

const NAME_SUGGESTIONS = [
  'Class 1 medical',
  'Class 2 medical',
  'PPL(A)',
  'CPL(A)',
  'ATPL(A)',
  'Instrument rating (IR)',
  'Multi-engine piston rating (MEP)',
  'Night rating',
  'Type rating',
  'English language proficiency',
];

const EMPTY_DOC = { kind: 'medical', name: '', reference: '', expiresOn: '' };

// ---------- Recency ----------

const RecencyCard = ({ title, rule, recency, unit = 'landing' }) => {
  const { status, landings, needed, currentUntil, daysLeft } = recency;
  const fill = Math.min(landings / REQUIRED_LANDINGS, 1) * 100;
  return (
    <section className={`card recency-card status-${status}`}>
      <div className="recency-top">
        <div>
          <h2 className="card-title">{title}</h2>
          <p className="card-subtitle">{rule}</p>
        </div>
        <StatusBadge status={status} label={status === 'expiring' ? 'Expiring soon' : undefined} />
      </div>

      <p className="recency-headline">
        {currentUntil ? (
          <>
            Current until <strong>{formatFlightDate(currentUntil)}</strong>
            <span className="muted"> · {describeDays(daysLeft)}</span>
          </>
        ) : (
          <>
            <strong>
              {needed} more {unit}
              {needed === 1 ? '' : 's'}
            </strong>{' '}
            needed to be current
          </>
        )}
      </p>

      <div
        className="recency-meter"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={REQUIRED_LANDINGS}
        aria-valuenow={Math.min(landings, REQUIRED_LANDINGS)}
        aria-label={`${landings} of ${REQUIRED_LANDINGS} ${unit}s`}
      >
        <span style={{ width: `${fill}%` }} />
      </div>
      <p className="recency-count">
        <span className="mono">{landings}</span> {unit}
        {landings === 1 ? '' : 's'} in the last {RECENCY_DAYS} days
      </p>
    </section>
  );
};

// ---------- Documents ----------

const DocumentForm = ({ initial, onCancel, onSave, saving }) => {
  const [form, setForm] = useState(initial);
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <form
      className="document-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
    >
      <div className="form-grid">
        <label className="field">
          <span className="field-label">Type</span>
          <select className="input" value={form.kind} onChange={update('kind')}>
            {DOCUMENT_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Name</span>
          <input
            className="input"
            type="text"
            list="documentNames"
            placeholder="e.g. Class 1 medical"
            maxLength={80}
            value={form.name}
            onChange={update('name')}
            required
            autoFocus
          />
          <datalist id="documentNames">
            {NAME_SUGGESTIONS.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </label>
        <label className="field">
          <span className="field-label">
            Reference <span className="optional">(optional)</span>
          </span>
          <input
            className="input mono"
            type="text"
            placeholder="Licence / certificate number"
            maxLength={50}
            value={form.reference}
            onChange={update('reference')}
          />
        </label>
        <label className="field">
          <span className="field-label">
            Expires on <span className="optional">(leave empty if it doesn&apos;t expire)</span>
          </span>
          <input
            className="input"
            type="date"
            value={form.expiresOn}
            onChange={update('expiresOn')}
          />
        </label>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save document'}
        </button>
      </div>
    </form>
  );
};

const Documents = () => {
  const { user, setUser } = useAuth();
  const showToast = useToast();
  // null = closed, 'new' = adding, otherwise the _id being edited
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const documents = useMemo(() => {
    const order = { expired: 0, expiring: 1, valid: 2, none: 3 };
    return [...(user.documents ?? [])]
      .map((doc) => ({ ...doc, ...documentStatus(doc) }))
      .sort((a, b) => order[a.status] - order[b.status] || (a.daysLeft ?? 0) - (b.daysLeft ?? 0));
  }, [user.documents]);

  const save = async (form) => {
    setSaving(true);
    setError('');
    try {
      const body = { ...form, expiresOn: form.expiresOn || null };
      const res =
        editing === 'new'
          ? await api.post('/users/me/documents', body)
          : await api.put(`/users/me/documents/${editing}`, body);
      setUser((u) => ({ ...u, documents: res.data.documents }));
      showToast(editing === 'new' ? 'Document added' : 'Document updated');
      setEditing(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save the document.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (doc) => {
    if (!window.confirm(`Remove "${doc.name}"?`)) return;
    try {
      const res = await api.delete(`/users/me/documents/${doc._id}`);
      setUser((u) => ({ ...u, documents: res.data.documents }));
      showToast('Document removed');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not remove the document.'), 'error');
    }
  };

  return (
    <section className="card documents">
      <div className="card-header">
        <div>
          <h2 className="card-title">Licences, medicals &amp; ratings</h2>
          <p className="card-subtitle">
            You&apos;ll get a warning 30 days before anything expires.
          </p>
        </div>
        {editing === null && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setEditing('new')}
          >
            <FaPlus aria-hidden="true" /> Add document
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error documents-alert" role="alert">
          <FaExclamationCircle aria-hidden="true" /> {error}
        </div>
      )}

      {editing === 'new' && (
        <DocumentForm
          initial={EMPTY_DOC}
          onCancel={() => setEditing(null)}
          onSave={save}
          saving={saving}
        />
      )}

      {documents.length === 0 && editing !== 'new' ? (
        <div className="documents-empty">
          <FaIdCard aria-hidden="true" />
          <p>
            Add your medical certificate, licence and ratings to keep track of their expiry dates.
          </p>
        </div>
      ) : (
        <ul className="document-list">
          {documents.map((doc) => {
            const Icon = KIND_ICONS[doc.kind] ?? FaFileAlt;
            if (editing === doc._id) {
              return (
                <li key={doc._id} className="document-editing">
                  <DocumentForm
                    initial={{
                      kind: doc.kind,
                      name: doc.name,
                      reference: doc.reference || '',
                      expiresOn: doc.expiresOn ? toDateKey(doc.expiresOn) : '',
                    }}
                    onCancel={() => setEditing(null)}
                    onSave={save}
                    saving={saving}
                  />
                </li>
              );
            }
            return (
              <li key={doc._id} className={`document-row status-${doc.status}`}>
                <span className="document-icon">
                  <Icon aria-hidden="true" />
                </span>
                <div className="document-main">
                  <strong>{doc.name}</strong>
                  <span className="muted">
                    {documentKindLabel(doc.kind)}
                    {doc.reference && (
                      <>
                        {' · '}
                        <span className="mono">{doc.reference}</span>
                      </>
                    )}
                  </span>
                </div>
                <div className="document-expiry">
                  {doc.expiresOn ? (
                    <>
                      <span>{formatFlightDate(doc.expiresOn)}</span>
                      <small className="muted">
                        {doc.status === 'expired' ? 'Expired' : 'Expires'}{' '}
                        {describeDays(doc.daysLeft)}
                      </small>
                    </>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </div>
                <StatusBadge status={doc.status} />
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setEditing(doc._id)}
                    title="Edit document"
                    disabled={editing !== null}
                  >
                    <FaPen aria-hidden="true" />
                    <span className="visually-hidden">Edit {doc.name}</span>
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => remove(doc)}
                    title="Remove document"
                    disabled={editing !== null}
                  >
                    <FaTrashAlt aria-hidden="true" />
                    <span className="visually-hidden">Remove {doc.name}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

// ---------- Page ----------

const Currency = ({ flightLogs }) => {
  const recency = useMemo(() => getRecency(flightLogs), [flightLogs]);

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Currency</h1>
          <p className="page-subtitle">
            Recency from your logged landings, and expiry dates for your licences and medicals.
          </p>
        </div>
      </header>

      <div className="recency-grid">
        <RecencyCard
          title="Passenger currency"
          rule={`${REQUIRED_LANDINGS} landings in ${RECENCY_DAYS} days`}
          recency={recency.day}
        />
        <RecencyCard
          title="Night currency"
          rule={`${REQUIRED_LANDINGS} night landings in ${RECENCY_DAYS} days`}
          recency={recency.night}
          unit="night landing"
        />
      </div>

      {recency.byType.length > 0 && (
        <section className="card by-type">
          <div className="card-header">
            <div>
              <h2 className="card-title">By aircraft type</h2>
              <p className="card-subtitle">Recency applies per type or class you fly.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="by-type-table">
              <thead>
                <tr>
                  <th>Aircraft type</th>
                  <th>Landings ({RECENCY_DAYS} days)</th>
                  <th>Current until</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recency.byType.map((t) => (
                  <tr key={t.type}>
                    <td>{t.type}</td>
                    <td className="mono">{t.landings}</td>
                    <td>{t.currentUntil ? formatFlightDate(t.currentUntil) : '—'}</td>
                    <td>
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <p className="currency-note">
        <FaInfoCircle aria-hidden="true" />
        <span>
          Based on the common ICAO baseline. Rules differ by authority (for example, EASA night
          currency needs only one night landing), so always confirm with your regulator.
          {recency.untracked > 0 &&
            ` ${recency.untracked} recent flight${recency.untracked === 1 ? ' was' : 's were'} logged before landings were recorded and ${recency.untracked === 1 ? "isn't" : "aren't"} counted.`}
        </span>
      </p>

      <Documents />
    </>
  );
};

export default Currency;
