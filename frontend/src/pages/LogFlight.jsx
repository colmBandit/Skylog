import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  FaArrowLeft,
  FaExclamationCircle,
  FaClock,
  FaCalendarAlt,
  FaRedoAlt,
  FaInfoCircle,
} from 'react-icons/fa';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDuration, getFlightDurationHours } from '../utils/flightStats';
import { toDateKey, todayKey } from '../utils/dates';
import { ROLES, formatHM, parseDuration, flightMinutes, hasLogbookFields } from '../utils/logbook';
import './LogFlight.css';

const AIRCRAFT_TYPES = [
  'Boeing 737',
  'Airbus A320',
  'Cessna 172',
  'Piper PA-28',
  'Boeing 747',
  'Airbus A380',
  'Embraer 190',
  'Bombardier CRJ200',
  'De Havilland DHC-8',
  'Beechcraft King Air',
];

const AIRPORTS = [
  'Nairobi (NBO)',
  'Mombasa (MBA)',
  'Kisumu (KIS)',
  'Eldoret (EDL)',
  'Malindi (MYD)',
  'Lamu (LAU)',
  'Ukunda (UKA)',
  'Nanyuki (NYK)',
  'Wilson (WIL)',
];

const LANDING_TYPES = [
  'Soft Landing',
  'Hard Landing',
  'Crosswind Landing',
  'Instrument Landing',
  'Visual Landing',
];

// Label for the "other pilot" name field, which depends on your role
const CREW_NAME_LABEL = {
  copilot: 'PIC name',
  dual: 'Instructor name',
  instructor: 'Student name',
};

const EMPTY_FORM = {
  date: '',
  aircraftType: '',
  aircraftRegistration: '',
  departureTime: '',
  arrivalTime: '',
  whereFrom: '',
  destination: '',
  role: 'pic',
  picName: '',
  nightTime: '',
  instrumentTime: '',
  crossCountry: false,
  dayLandings: '1',
  nightLandings: '0',
  landingType: '',
  notes: '',
};

const Options = ({ id, values }) => (
  <datalist id={id}>
    {values.map((value) => (
      <option key={value} value={value} />
    ))}
  </datalist>
);

// API flight -> form state (durations as "h:mm" text, counts as strings for the inputs)
const formFromLog = (log) => ({
  date: toDateKey(log.date),
  aircraftType: log.aircraftType,
  aircraftRegistration: log.aircraftRegistration || '',
  departureTime: log.departureTime,
  arrivalTime: log.arrivalTime,
  whereFrom: log.whereFrom,
  destination: log.destination,
  role: log.role || 'pic',
  picName: log.picName || '',
  nightTime: log.nightMinutes ? formatHM(log.nightMinutes) : '',
  instrumentTime: log.instrumentMinutes ? formatHM(log.instrumentMinutes) : '',
  crossCountry: Boolean(log.crossCountry),
  dayLandings: String(log.dayLandings ?? 1),
  nightLandings: String(log.nightLandings ?? 0),
  landingType: log.landingType,
  notes: log.notes || '',
});

// Form state -> API payload, or { error } when something can't be saved as entered
const payloadFromForm = (form) => {
  const nightMinutes = parseDuration(form.nightTime);
  const instrumentMinutes = parseDuration(form.instrumentTime);
  if (nightMinutes === null) return { error: 'Night time should look like 1:30 or 1.5' };
  if (instrumentMinutes === null) return { error: 'Instrument time should look like 1:30 or 1.5' };

  const total = flightMinutes(form);
  if (nightMinutes > total) return { error: 'Night time cannot be longer than the flight' };
  if (instrumentMinutes > total)
    return { error: 'Instrument time cannot be longer than the flight' };

  const { nightTime, instrumentTime, ...rest } = form; // eslint-disable-line no-unused-vars
  return {
    payload: {
      ...rest,
      picName: form.role === 'pic' ? '' : form.picName,
      nightMinutes,
      instrumentMinutes,
      dayLandings: Number(form.dayLandings || 0),
      nightLandings: Number(form.nightLandings || 0),
    },
  };
};

// True when the entered date (and departure time, if set) is still in the future
const isFutureFlight = (form) => {
  if (!form.date) return false;
  if (!form.departureTime) return form.date > todayKey();
  return new Date(`${form.date}T${form.departureTime}`) > new Date();
};

const LogFlight = ({ flightLogs, setFlightLogs }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();
  const showToast = useToast();
  const { id } = useParams();
  // "Log again": /log-flight?from=<id> copies an existing flight into a new entry
  const [searchParams] = useSearchParams();
  const copyFromId = id ? null : searchParams.get('from');
  const copiedFrom = useRef(null);

  const editingLog = id ? flightLogs.find((log) => log._id === id) : null;
  const isLegacy = editingLog && !hasLogbookFields(editingLog);

  // Clear the form only when switching from editing to a new flight, not every time the
  // flight list (re)loads, or a slow fetch would wipe what the user has already typed.
  useEffect(() => {
    if (!id && !copyFromId) setForm(EMPTY_FORM);
  }, [id, copyFromId]);

  useEffect(() => {
    if (!copyFromId || copiedFrom.current === copyFromId) return;
    const source = flightLogs.find((log) => log._id === copyFromId);
    if (source) {
      copiedFrom.current = copyFromId; // copy once, so later reloads don't overwrite edits
      setForm({ ...formFromLog(source), date: todayKey(), notes: '' });
    }
  }, [copyFromId, flightLogs]);

  useEffect(() => {
    if (!id) return;
    const selectedLog = flightLogs.find((log) => log._id === id);
    if (selectedLog) setForm(formFromLog(selectedLog));
  }, [id, flightLogs]);

  const update = (field) => (e) =>
    setForm((f) => ({
      ...f,
      [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    }));

  const upcoming = isFutureFlight(form);
  const hasTimes = form.departureTime && form.arrivalTime;
  const duration = hasTimes ? formatDuration(getFlightDurationHours(form)) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const { payload, error: formError } = payloadFromForm(form);
    if (formError) {
      setError(formError);
      return;
    }
    setSaving(true);
    try {
      if (id) {
        const response = await api.put(`/flights/${id}`, payload);
        setFlightLogs((prevLogs) => prevLogs.map((log) => (log._id === id ? response.data : log)));
        showToast('Flight updated');
      } else {
        const response = await api.post('/flights', payload);
        setFlightLogs((prevLogs) => [...prevLogs, response.data]);
        showToast(upcoming ? 'Upcoming flight planned' : 'Flight logged');
      }
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save flight log.'));
      setSaving(false);
    }
  };

  return (
    <div className="log-flight">
      <Link to="/dashboard" className="back-link">
        <FaArrowLeft aria-hidden="true" /> Back to dashboard
      </Link>

      <header className="page-header">
        <div>
          <h1 className="page-title">{id ? 'Edit flight' : 'Log a flight'}</h1>
          <p className="page-subtitle">
            {id
              ? 'Update the details of this entry.'
              : 'Record a flight you’ve flown, or plan an upcoming one.'}
          </p>
        </div>
      </header>

      <form className="card log-form" onSubmit={handleSubmit}>
        {error && (
          <div className="alert alert-error" role="alert">
            <FaExclamationCircle aria-hidden="true" /> {error}
          </div>
        )}
        {copyFromId && copiedFrom.current && (
          <div className="alert alert-info">
            <FaRedoAlt aria-hidden="true" /> Copied from an earlier flight. Check the date and times
            before saving.
          </div>
        )}
        {isLegacy && (
          <div className="alert alert-info">
            <FaInfoCircle aria-hidden="true" /> This flight was logged before role, landings and
            night/instrument time were tracked. Fill them in below and save to complete the entry.
          </div>
        )}

        <fieldset className="form-section">
          <legend>Flight details</legend>
          <div className="form-grid">
            <div className="field span-2">
              <label className="field-label" htmlFor="flight-date">
                Date
              </label>
              <input
                id="flight-date"
                className="input"
                type="date"
                value={form.date}
                onChange={update('date')}
                aria-describedby={upcoming ? 'flight-date-hint' : undefined}
                required
              />
              {upcoming && (
                <span id="flight-date-hint" className="field-hint upcoming-hint">
                  <FaCalendarAlt aria-hidden="true" /> Upcoming flight: it won&apos;t count toward
                  your hours until it&apos;s flown.
                </span>
              )}
            </div>
            <label className="field">
              <span className="field-label">Aircraft type</span>
              <input
                className="input"
                type="text"
                list="aircraftTypeList"
                placeholder="e.g. Cessna 172"
                value={form.aircraftType}
                onChange={update('aircraftType')}
                required
              />
              <Options id="aircraftTypeList" values={AIRCRAFT_TYPES} />
            </label>
            <label className="field">
              <span className="field-label">
                Registration <span className="optional">(optional)</span>
              </span>
              <input
                className="input mono registration-input"
                type="text"
                placeholder="e.g. 5Y-ABC"
                maxLength={15}
                value={form.aircraftRegistration}
                onChange={update('aircraftRegistration')}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>Route</legend>
          <div className="form-grid">
            <label className="field">
              <span className="field-label">From</span>
              <input
                className="input"
                type="text"
                list="whereFromList"
                placeholder="e.g. Wilson (WIL)"
                value={form.whereFrom}
                onChange={update('whereFrom')}
                required
              />
              <Options id="whereFromList" values={AIRPORTS} />
            </label>
            <label className="field">
              <span className="field-label">To</span>
              <input
                className="input"
                type="text"
                list="destinationList"
                placeholder="e.g. Nanyuki (NYK)"
                value={form.destination}
                onChange={update('destination')}
                required
              />
              <Options id="destinationList" values={AIRPORTS} />
            </label>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>Times</legend>
          <div className="form-grid times-grid">
            <label className="field">
              <span className="field-label">Departure</span>
              <input
                className="input mono"
                type="time"
                value={form.departureTime}
                onChange={update('departureTime')}
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Arrival</span>
              <input
                className="input mono"
                type="time"
                value={form.arrivalTime}
                onChange={update('arrivalTime')}
                required
              />
            </label>
            <div className="duration-readout" aria-live="polite">
              <FaClock aria-hidden="true" />
              <div>
                <span className="field-label">Duration</span>
                <strong className="mono">{duration ?? '--'}</strong>
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>Crew &amp; conditions</legend>
          <div className="form-grid">
            <div className="field span-2" role="radiogroup" aria-labelledby="role-label">
              <span className="field-label" id="role-label">
                Your role
              </span>
              <div className="role-options">
                {ROLES.map((role) => (
                  <label
                    key={role.value}
                    className={`role-option${form.role === role.value ? ' active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role.value}
                      checked={form.role === role.value}
                      onChange={update('role')}
                    />
                    <strong>{role.label}</strong>
                    <small>{role.long}</small>
                  </label>
                ))}
              </div>
            </div>

            {form.role !== 'pic' && (
              <label className="field span-2">
                <span className="field-label">
                  {CREW_NAME_LABEL[form.role]} <span className="optional">(optional)</span>
                </span>
                <input
                  className="input"
                  type="text"
                  maxLength={100}
                  value={form.picName}
                  onChange={update('picName')}
                />
              </label>
            )}

            <div className="field">
              <label className="field-label" htmlFor="night-time">
                Night time
              </label>
              <div className="input-with-action">
                <input
                  id="night-time"
                  className="input mono"
                  type="text"
                  inputMode="decimal"
                  placeholder="0:00"
                  value={form.nightTime}
                  onChange={update('nightTime')}
                  aria-describedby="duration-format"
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={!hasTimes}
                  onClick={() => setForm((f) => ({ ...f, nightTime: formatHM(flightMinutes(f)) }))}
                >
                  All
                </button>
              </div>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="instrument-time">
                Instrument time
              </label>
              <div className="input-with-action">
                <input
                  id="instrument-time"
                  className="input mono"
                  type="text"
                  inputMode="decimal"
                  placeholder="0:00"
                  value={form.instrumentTime}
                  onChange={update('instrumentTime')}
                  aria-describedby="duration-format"
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={!hasTimes}
                  onClick={() =>
                    setForm((f) => ({ ...f, instrumentTime: formatHM(flightMinutes(f)) }))
                  }
                >
                  All
                </button>
              </div>
            </div>
            <p id="duration-format" className="field-hint muted span-2">
              Enter time as h:mm (1:30) or decimal hours (1.5). &ldquo;All&rdquo; fills in the full
              flight time.
            </p>

            <label className="checkbox span-2">
              <input
                type="checkbox"
                checked={form.crossCountry}
                onChange={update('crossCountry')}
              />
              <span>
                <strong>Cross-country flight</strong>
                <small>Count this flight toward your cross-country time.</small>
              </span>
            </label>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>Landings &amp; notes</legend>
          <div className="form-grid">
            <label className="field">
              <span className="field-label">Day landings</span>
              <input
                className="input mono"
                type="number"
                min="0"
                max="99"
                step="1"
                value={form.dayLandings}
                onChange={update('dayLandings')}
                required
              />
            </label>
            <label className="field">
              <span className="field-label">Night landings</span>
              <input
                className="input mono"
                type="number"
                min="0"
                max="99"
                step="1"
                value={form.nightLandings}
                onChange={update('nightLandings')}
                required
              />
            </label>
            <label className="field span-2">
              <span className="field-label">Landing type</span>
              <input
                className="input"
                type="text"
                list="landingTypeList"
                placeholder="e.g. Visual Landing"
                value={form.landingType}
                onChange={update('landingType')}
                required
              />
              <Options id="landingTypeList" values={LANDING_TYPES} />
            </label>
            <label className="field span-2">
              <span className="field-label">
                Notes <span className="optional">(optional)</span>
              </span>
              <textarea
                className="input"
                placeholder="Weather, remarks, anything worth remembering…"
                value={form.notes}
                onChange={update('notes')}
              />
            </label>
          </div>
        </fieldset>

        <div className="form-actions">
          <Link to="/dashboard" className="btn btn-ghost">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : id ? 'Update flight' : upcoming ? 'Plan flight' : 'Save flight'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LogFlight;
