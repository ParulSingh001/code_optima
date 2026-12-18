import { useEffect, useState } from 'react'
import PerformanceChart from '../components/PerformanceChart'
import ReasonList from '../components/ReasonList'
import { getAnalysis } from '../services/api'
import { languageLabel } from '../utils/format'
import '../styles/pages.css'
import '../styles/analyzer.css'
import '../styles/analysis-detail.css'

const AnalysisDetail = ({ analysisId, navigateTo }) => {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(Boolean(analysisId))
  const [error, setError] = useState(analysisId ? '' : 'No analysis was selected.')
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!analysisId) return
    let cancelled = false
    getAnalysis(analysisId)
      .then((record) => !cancelled && setAnalysis(record))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [analysisId])

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading analysis...</div>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="page-container">
        <div className="error-message">{error || 'This analysis was not found.'}</div>
        <button className="btn btn-secondary" onClick={() => navigateTo('history')}>Back to History</button>
      </div>
    )
  }

  const staticAnalysis = analysis.static_analysis || {}
  const time = staticAnalysis.time_complexity || {}
  const space = staticAnalysis.space_complexity || {}
  const bottlenecks = staticAnalysis.bottlenecks || []
  const dynamic = analysis.dynamic_analysis
  const aiSuggestions = analysis.ai?.suggestions || []

  const tabs = [
    ['overview', 'Overview'],
    ['static', 'Static Analysis'],
    ['dynamic', 'Runtime Measurement'],
    ['code', 'Source Code'],
  ]

  return (
    <div className="page-container">
      <div className="detail-header">
        <button className="btn-back" onClick={() => navigateTo('history')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back
        </button>
        <div>
          <h1>{analysis.name}</h1>
          <div className="detail-meta">
            <span className="language-badge">{languageLabel(analysis.language)}</span>
            <span className="timestamp">{new Date(analysis.created_at).toLocaleString()}</span>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => navigateTo('analyzer', analysis.id)}>
          Open in Analyzer
        </button>
      </div>

      <div className="tabs">
        {tabs.map(([id, label]) => (
          <button key={id} className={`tab-btn ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="tab-panel">
            <div className="section-card">
              <h2>Summary</h2>
              <div className="stats-grid">
                <div className="stat-item">
                  <label>Time Complexity (estimated)</label>
                  <div className="stat-value large">{time.estimated_complexity || 'Unknown'}</div>
                </div>
                <div className="stat-item">
                  <label>Space Complexity (estimated)</label>
                  <div className="stat-value large">{space.estimated_complexity || 'Unknown'}</div>
                </div>
                <div className="stat-item">
                  <label>Time Complexity (measured)</label>
                  <div className="stat-value large">{dynamic?.empirical_complexity || 'Not measured'}</div>
                </div>
              </div>
            </div>

            <div className="section-card">
              <h2>Performance Issues</h2>
              {bottlenecks.length === 0 ? (
                <p className="empty-note">No performance issues detected.</p>
              ) : (
                <div className="issues-list">
                  {bottlenecks.map((issue) => (
                    <div key={`${issue.type}-${issue.line}`} className={`issue-item issue-${issue.severity}`}>
                      <div className="issue-header">
                        <span className="issue-severity">{String(issue.severity).toUpperCase()}</span>
                        <span className="issue-line">Line {issue.line}</span>
                      </div>
                      <p>{issue.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {aiSuggestions.length > 0 && (
              <div className="section-card">
                <h2>Optimization Suggestions</h2>
                <div className="suggestions-list">
                  {aiSuggestions.map((item, index) => (
                    <div key={index} className="suggestion-item">
                      <span className={`badge priority-badge priority-${item.priority}`}>{item.priority}</span>
                      <h4>{item.category}</h4>
                      <p>{item.suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'static' && (
          <div className="tab-panel">
            <div className="section-card">
              <h2>Static Code Analysis</h2>
              <div className="analysis-details">
                <div className="detail-row">
                  <span className="detail-label">Time Complexity:</span>
                  <span className="detail-value">{time.estimated_complexity || 'Unknown'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Space Complexity:</span>
                  <span className="detail-value">{space.estimated_complexity || 'Unknown'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Max Loop Nesting:</span>
                  <span className="detail-value">{time.nested_loops ?? 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Recursive Calls:</span>
                  <span className="detail-value">{time.recursive_call_sites ?? 'N/A'}</span>
                </div>
              </div>
              <ReasonList title="Why this time complexity?" reasons={time.reasons} />
              <ReasonList title="Why this space complexity?" reasons={space.reasons} />
            </div>
          </div>
        )}

        {activeTab === 'dynamic' && (
          <div className="tab-panel">
            <div className="section-card">
              <h2>Runtime Measurement</h2>
              {dynamic ? (
                <>
                  {dynamic.error && <div className="dynamic-warning">{dynamic.error}</div>}
                  <p className="tab-description">
                    Measured complexity: <strong>{dynamic.empirical_complexity}</strong>
                    {dynamic.growth_exponent !== null && dynamic.growth_exponent !== undefined && (
                      <> · running time grows like n<sup>{dynamic.growth_exponent}</sup></>
                    )}
                  </p>
                  <PerformanceChart results={dynamic.test_results} />
                </>
              ) : (
                <p className="empty-note">
                  {analysis.language === 'python'
                    ? 'Not measured yet. Click "Open in Analyzer" and select the Runtime Measurement tab.'
                    : 'Runtime measurement is available for Python code only.'}
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'code' && (
          <div className="tab-panel">
            <div className="section-card">
              <h2>Source Code</h2>
              <pre className="code-block"><code>{analysis.code}</code></pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalysisDetail
