import React from 'react';
import './PerformanceGraph.css';

function PerformanceGraph({ metrics }) {
  if (!metrics || metrics.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-gray-500 text-center py-8">No performance data available</p>
      </div>
    );
  }

  const maxValue = Math.max(...metrics.map(m => m.value));

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-6">Performance Metrics</h3>
      <div className="space-y-4">
        {metrics.map((metric, index) => (
          <div key={index}>
            <div className="flex justify-between mb-2">
              <span className="text-gray-700 font-semibold">{metric.name}</span>
              <span className="text-blue-600 font-bold">{metric.value}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${(metric.value / maxValue) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PerformanceGraph;
