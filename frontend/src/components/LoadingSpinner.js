import React from 'react';
import { Loader } from 'lucide-react';
import './LoadingSpinner.css';

function LoadingSpinner({ message = 'Analyzing your code...' }) {
  return (
    <div className="loading-container">
      <div className="spinner">
        <Loader size={48} className="spinner-icon" />
      </div>
      <p className="loading-message">{message}</p>
    </div>
  );
}

export default LoadingSpinner;
