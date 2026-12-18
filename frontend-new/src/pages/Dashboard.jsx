import { useEffect, useState } from 'react'
import { getStats, listAnalyses } from '../services/api'
import { complexityBadgeClass, languageLabel, timeAgo } from '../utils/format'
import '../styles/pages.css'

const Dashboard = ({ navigateTo }) => {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    // Both requests run in parallel; the page waits for both.
    Promise.all([getStats(), listAnalyses({ limit: 5 })])
      .then(([statsData, page]) => {
        if (cancelled) return
        setStats(statsData)
        setRecent(page.items)
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const show = (value) => (loading ? '…' : value ?? '—')

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>CodeOptima estimates the complexity of your code, measures how its running time grows, and suggests optimizations.</p>
      </div>

      <div className="dashboard-grid">
        <div className="hero-section">
          <div className="hero-content">
            <h2>Analyze Your Code Performance</h2>
            <p>Paste a function and see its Big-O estimate with an explanation, real timing measurements and AI suggestions.</p>
            <button className="btn btn-primary btn-large" onClick={() => navigateTo('analyzer')}>
              Start Analysis
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                <polyline points="17 6 23 6 23 12"></polyline>
              </svg>
            </div>
            <div className="stat-content">
              <p className="stat-label">Total Analyses</p>
              <p className="stat-value">{show(stats?.total_analyses)}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(236, 72, 153, 0.1)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2">
                <path d="M12 2v20M2 12h20"></path>
              </svg>
            </div>
            <div className="stat-content">
              <p className="stat-label">Most Common Time Complexity</p>
              <p className="stat-value">{show(stats?.most_common_time_complexity)}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
            </div>
            <div className="stat-content">
              <p className="stat-label">AI Suggestions Received</p>
              <p className="stat-value">{show(stats?.ai_suggestions)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Recent Analyses</h2>
          {recent.length > 0 && (
            <button className="btn btn-secondary" onClick={() => navigateTo('history')}>View All</button>
          )}
        </div>

        {error ? (
          <div className="error-message">{error}</div>
        ) : loading ? (
          <div className="loading">Loading recent analyses...</div>
        ) : recent.length === 0 ? (
          <div className="empty-state-card">
            <h3>No analyses yet</h3>
            <p>Every analysis you run is saved, and the latest ones appear here.</p>
          </div>
        ) : (
          <div className="analyses-table">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Language</th>
                  <th>Time Complexity</th>
                  <th>Analyzed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((analysis) => (
                  <tr key={analysis.id}>
                    <td className="name-cell">{analysis.name}</td>
                    <td>{languageLabel(analysis.language)}</td>
                    <td>
                      <span className={`badge ${complexityBadgeClass(analysis.time_complexity)}`}>
                        {analysis.time_complexity}
                      </span>
                    </td>
                    <td>{timeAgo(analysis.created_at)}</td>
                    <td>
                      <button className="btn-action" onClick={() => navigateTo('analysis-detail', analysis.id)}>
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="section">
        <h2>Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                <polyline points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5 12 3"></polyline>
              </svg>
            </div>
            <h3>Static Analysis</h3>
            <p>Estimates time and space complexity from the code structure, without running it, and explains each result.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              </svg>
            </div>
            <h3>Runtime Measurement</h3>
            <p>Runs Python code on growing inputs and fits how the running time grows.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                <circle cx="12" cy="12" r="9"></circle>
                <polyline points="12 7 12 12 16 14"></polyline>
              </svg>
            </div>
            <h3>AI Suggestions</h3>
            <p>Code-specific optimization tips from an LLM, with rule-based suggestions when AI is unavailable.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
