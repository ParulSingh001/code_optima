import React from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import './ComplexityCard.css';

function ComplexityCard({ 
  title, 
  complexity, 
  confidence = 0.8,
  icon: Icon = BarChart3,
  subtitle = '',
  details = []
}) {
  return (
    <div className="complexity-card">
      <div className="card-header">
        <div className="card-title-group">
          <Icon size={24} className="card-icon" />
          <div>
            <h3>{title}</h3>
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
        </div>
        <div className="confidence-badge">
          {Math.round(confidence * 100)}%
        </div>
      </div>

      <div className="complexity-value">{complexity}</div>

      {details.length > 0 && (
        <ul className="details-list">
          {details.map((detail, idx) => (
            <li key={idx} className="detail-item">
              {typeof detail === 'string' ? detail : detail.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ComplexityCard;
