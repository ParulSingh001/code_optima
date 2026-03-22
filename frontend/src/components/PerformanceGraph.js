import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './PerformanceGraph.css';

function PerformanceGraph({ dynamicResults = [] }) {
  const chartData = useMemo(() => {
    return dynamicResults.map(result => ({
      inputSize: result.input_size,
      time: (result.execution_time * 1000).toFixed(2), // Convert to ms
      memory: result.memory_peak_mb?.toFixed(2) || 0,
    }));
  }, [dynamicResults]);

  if (!chartData || chartData.length === 0) {
    return null;
  }

  return (
    <div className="performance-graph">
      <div className="graph-header">
        <h3>Performance Analysis</h3>
        <p className="graph-subtitle">Execution Time vs Input Size</p>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis 
              dataKey="inputSize" 
              label={{ value: 'Input Size', position: 'insideBottomRight', offset: -5 }}
              stroke="#666"
            />
            <YAxis 
              label={{ value: 'Execution Time (ms)', angle: -90, position: 'insideLeft' }}
              stroke="#666"
            />
            <Tooltip 
              contentStyle={{
                background: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #ccc',
                borderRadius: '8px',
              }}
              formatter={(value) => `${value} ms`}
              labelFormatter={(label) => `Input Size: ${label}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="time" 
              stroke="#667eea" 
              strokeWidth={2}
              dot={{ fill: '#667eea', r: 5 }}
              activeDot={{ r: 7 }}
              name="Execution Time (ms)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="performance-stats">
        {chartData.length > 0 && (
          <>
            <div className="stat-item">
              <span className="stat-label">Min Time:</span>
              <span className="stat-value">{Math.min(...chartData.map(d => parseFloat(d.time))).toFixed(3)} ms</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Max Time:</span>
              <span className="stat-value">{Math.max(...chartData.map(d => parseFloat(d.time))).toFixed(3)} ms</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Largest Input:</span>
              <span className="stat-value">{Math.max(...chartData.map(d => d.inputSize))}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PerformanceGraph;
