import { FaCheckCircle, FaExclamationTriangle, FaTimesCircle, FaInfinity } from 'react-icons/fa';

// Status is always icon + label, never colour alone.
const TONES = {
  current: { className: 'badge-success', icon: FaCheckCircle, label: 'Current' },
  valid: { className: 'badge-success', icon: FaCheckCircle, label: 'Valid' },
  expiring: { className: 'badge-amber', icon: FaExclamationTriangle, label: 'Expiring soon' },
  lapsed: { className: 'badge-danger', icon: FaTimesCircle, label: 'Not current' },
  expired: { className: 'badge-danger', icon: FaTimesCircle, label: 'Expired' },
  none: { className: '', icon: FaInfinity, label: 'No expiry' },
};

const StatusBadge = ({ status, label }) => {
  const tone = TONES[status] ?? TONES.none;
  const Icon = tone.icon;
  return (
    <span className={`badge ${tone.className}`}>
      <Icon aria-hidden="true" /> {label ?? tone.label}
    </span>
  );
};

export default StatusBadge;
