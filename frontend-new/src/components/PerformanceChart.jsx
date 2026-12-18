import { formatMemory, formatSeconds } from '../utils/format'

/**
 * Horizontal bar per input size plus a table: how long each run took.
 * Bars are scaled to the slowest run, so the growth is visible at any speed.
 */
const PerformanceChart = ({ results = [] }) => {
  if (results.length === 0) return null
  const slowest = Math.max(...results.map((r) => r.execution_time || 0)) || 1

  return (
    <>
      <div className="performance-graph">
        {results.map((result) => {
          const width = result.execution_time ? Math.max(2, (result.execution_time / slowest) * 100) : 0
          return (
            <div key={result.input_size} className="performance-row">
              <div className="performance-label">n = {result.input_size}</div>
              <div className="performance-bar">
                <span style={{ width: `${width}%` }}></span>
              </div>
              <div className="performance-time">
                {result.success ? formatSeconds(result.execution_time) : 'failed'}
              </div>
            </div>
          )
        })}
      </div>

      <div className="performance-table">
        <table>
          <thead>
            <tr>
              <th>Input size (n)</th>
              <th>Time (best run)</th>
              <th>Peak memory</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => (
              <tr key={result.input_size}>
                <td>{result.input_size}</td>
                <td>{formatSeconds(result.execution_time)}</td>
                <td>{formatMemory(result.memory_peak_mb)}</td>
                <td>{result.success ? 'OK' : result.error}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default PerformanceChart
