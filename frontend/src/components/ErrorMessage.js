import React from 'react';
import { AlertCircle } from 'lucide-react';
import './ErrorMessage.css';

function ErrorMessage({ message, onDismiss }) {
  return (
    <div className="error-message">
      <div className="error-content">
        <AlertCircle size={20} className="error-icon" />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button className="error-close" onClick={onDismiss}>
          ×
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
