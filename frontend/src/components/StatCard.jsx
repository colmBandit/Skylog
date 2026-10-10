import './StatCard.css';

const StatCard = ({ label, value, hint, icon, tone = 'accent' }) => (
  <div className="stat-card">
    <div className="stat-card-top">
      <span className="stat-card-label">{label}</span>
      {icon && <span className={`stat-card-icon tone-${tone}`}>{icon}</span>}
    </div>
    <div className="stat-card-value" title={typeof value === 'string' ? value : undefined}>
      {value}
    </div>
    {hint && <div className="stat-card-hint">{hint}</div>}
  </div>
);

export default StatCard;
