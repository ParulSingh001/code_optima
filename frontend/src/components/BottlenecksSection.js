import React from 'react';
import { AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import './BottlenecksSection.css';

function BottlenecksSection({ bottlenecks = [] }) {
  if (!bottlenecks || bottlenecks.length === 0) {
    return (
      <div className="bottlenecks-section">
        <div className="section-header">
          <CheckCircle size={24} className="icon-success" />
          <h3>Performance Bottlenecks</h3>
        </div>
        <p className="empty-state">No bottlenecks detected! Your code looks good.</p>
      </div>
    );
  }

  const getIcon = (severity) => {
    switch (severity) {
      case 'high':
        return <AlertCircle size={20} className="icon-error" />;
      case 'medium':
        return <AlertTriangle size={20} className="icon-warning" />;
      default:
        return <AlertTriangle size={20} className="icon-info" />;
    }
  };

  const getSeverityClass = (severity) => {
    return `bottleneck-item severity-${severity}`;
  };

  return (
    <div className="bottlenecks-section">
      <div className="section-header">
        <AlertCircle size={24} className="icon-warning" />
        <h3>Performance Bottlenecks</h3>
      </div>

      <div className="bottlenecks-list">
        {bottlenecks.map((bottleneck, idx) => (
          <div key={idx} className={getSeverityClass(bottleneck.severity)}>
            <div className="bottleneck-header">
              {getIcon(bottleneck.severity)}
              <div className="bottleneck-info">
                <h4>{bottleneck.type.replace(/_/g, ' ')}</h4>
                {bottleneck.line && (
                  <span className="line-number">Line {bottleneck.line}</span>
                )}
              </div>
              <span className={`severity-badge severity-${bottleneck.severity}`}>
                {bottleneck.severity}
              </span>
            </div>
            {bottleneck.message && (
              <p className="bottleneck-message">{bottleneck.message}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default BottlenecksSection;
