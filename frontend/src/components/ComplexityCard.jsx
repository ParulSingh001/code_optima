import React from 'react';
import { BarChart3 } from 'lucide-react';
import './ComplexityCard.css';

function ComplexityCard({ 
  title, 
  complexity, 
  confidence = 0.8,
  icon: Icon = BarChart3,
  subtitle = '',
  details = [],
  value
}) {
  const complexityColors = {
    low: 'text-green-600 bg-green-50',
    medium: 'text-yellow-600 bg-yellow-50',
    high: 'text-red-600 bg-red-50',
  };

  const borderColors = {
    low: 'border-l-4 border-green-600',
    medium: 'border-l-4 border-yellow-600',
    high: 'border-l-4 border-red-600',
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${borderColors[complexity] || 'border-l-4 border-gray-400'}`}>
      <div className="card-header">
        <div className="card-title-group">
          <Icon size={24} className="card-icon" />
          <div>
            <h3 className="text-gray-600 font-semibold text-sm mb-2">{title}</h3>
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
        </div>
        <div className="confidence-badge">
          {Math.round(confidence * 100)}%
        </div>
      </div>

      <div className="complexity-value text-3xl font-bold text-gray-800 mb-3">{value}</div>

      <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${complexityColors[complexity] || 'bg-gray-50 text-gray-600'}`}>
        {complexity?.charAt(0).toUpperCase() + complexity?.slice(1) || 'Unknown'}
      </span>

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
