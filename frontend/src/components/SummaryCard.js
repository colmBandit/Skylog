import React from 'react';
import './SummaryCard.css';

const SummaryCard = ({ title, value, icon, children }) => {
  return (
    <div className="summary-card">
      <div className="summary-card-header">
        {icon && <div className="summary-card-icon">{icon}</div>}
        <h3>{title}</h3>
        {value && <p>{value}</p>}
      </div>
      <div className="summary-card-body">
        {children}
      </div>
    </div>
  );
};

export default SummaryCard;
