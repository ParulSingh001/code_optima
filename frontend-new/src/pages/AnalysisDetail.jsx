import { useState, useEffect } from 'react'
import '../styles/pages.css'
import '../styles/analysis-detail.css'

const AnalysisDetail = ({ analysisId, navigateTo }) => {
  const [analysisData, setAnalysisData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const STORAGE_KEY = 'codeoptima_analyses'

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        const parsed = stored ? JSON.parse(stored) : []
        const match = parsed.find((item) => String(item.id) === String(analysisId))

        if (!match) {
          setAnalysisData(null)
          setLoading(false)
          return
        }

        const staticAnalysis = match.static_analysis || {}
        const bottlenecks = staticAnalysis.bottlenecks || []
        const patterns = staticAnalysis.time_complexity?.patterns || []
        const issues = bottlenecks.map((issue, idx) => ({
          name: issue.type || 'Potential bottleneck',
          severity: issue.severity || 'medium',
          description: issue.message || 'Potential performance issue detected',
          line: issue.line || idx + 1,
          suggestion: issue.suggestion || 'Consider optimizing this area',
        }))

        const aiSuggestions = (match.ai_suggestions || []).map((item) => ({
          title: item.category || 'Optimization',
          description: item.suggestion || item.text || item.message || 'Consider optimizing this area',
          example: item.example || '',
          impact: item.impact || '',
        }))

        const dynamic = match.dynamic_analysis || {}
        const testResults = dynamic.test_results || []
        const performanceData = testResults.map((result) => ({
          inputSize: result.input_size ?? result.inputSize,
          executionTime: result.execution_time ?? result.executionTime,
        }))

        setAnalysisData({
          id: match.id,
          name: match.name || 'Untitled Analysis',
          language: match.language || 'unknown',
          code: match.code || '',
          timestamp: match.timestamp || new Date().toISOString(),
          staticAnalysis: {
            timeComplexity: match.timeComplexity || staticAnalysis.time_complexity?.estimated_complexity || 'Unknown',
            spaceComplexity: match.spaceComplexity || staticAnalysis.space_complexity?.estimated_complexity || 'Unknown',
            patterns: patterns,
            loops: staticAnalysis.loops ?? 0,
            recursionDepth: staticAnalysis.recursion_depth || 'Unknown',
          },
          dynamicAnalysis: {
            timeComplexity: dynamic.empirical_complexity || 'Unavailable',
            spaceComplexity: staticAnalysis.space_complexity?.estimated_complexity || 'Unknown',
            performanceData: performanceData,
          },
          issues: issues,
          aiSuggestions: aiSuggestions,
        })
        setLoading(false)
      } catch (error) {
        console.error('Error fetching analysis:', error)
        setLoading(false)
      }
    }

    if (analysisId) {
      fetchAnalysis()
    }
  }, [analysisId])

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading analysis details...</div>
      </div>
    )
  }

  if (!analysisData) {
    return (
      <div className="page-container">
        <div className="error-message">Analysis not found</div>
      </div>
    )
  }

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
          <h1>{analysisData.name}</h1>
          <div className="detail-meta">
            <span className="language-badge">{analysisData.language}</span>
            <span className="timestamp">{new Date(analysisData.timestamp).toLocaleString()}</span>
          </div>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigateTo('analyzer', analysisData.id)}
        >
          Open In Analyzer
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'static' ? 'active' : ''}`}
          onClick={() => setActiveTab('static')}
        >
          Static Analysis
        </button>
        <button
          className={`tab-btn ${activeTab === 'dynamic' ? 'active' : ''}`}
          onClick={() => setActiveTab('dynamic')}
        >
          Dynamic Analysis
        </button>
        <button
          className={`tab-btn ${activeTab === 'code' ? 'active' : ''}`}
          onClick={() => setActiveTab('code')}
        >
          Source Code
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="tab-panel">
            <div className="detail-grid">
              {/* Quick Stats */}
              <div className="section-card">
                <h2>Quick Stats</h2>
                <div className="stats-grid">
                  <div className="stat-item">
                    <label>Time Complexity</label>
                    <div className="stat-value large">{analysisData.staticAnalysis.timeComplexity}</div>
                  </div>
                  <div className="stat-item">
                    <label>Space Complexity</label>
                    <div className="stat-value large">{analysisData.staticAnalysis.spaceComplexity}</div>
                  </div>
                </div>
              </div>

              {/* Detected Patterns */}
              {analysisData.staticAnalysis.patterns && (
                <div className="section-card">
                  <h2>Algorithm Patterns</h2>
                  <div className="patterns-list">
                    {analysisData.staticAnalysis.patterns.map((pattern, idx) => (
                      <span key={idx} className="pattern-badge">{pattern}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Issues */}
            {analysisData.issues.length > 0 && (
              <div className="section-card">
                <h2>Issues Found</h2>
                <div className="issues-list">
                  {analysisData.issues.map((issue, idx) => (
                    <div key={idx} className={`issue-item issue-${issue.severity}`}>
                      <div className="issue-header">
                        <span className="issue-severity">{issue.severity.toUpperCase()}</span>
                        <span className="issue-line">Line {issue.line}</span>
                      </div>
                      <h4>{issue.name}</h4>
                      <p>{issue.description}</p>
                      <div className="issue-suggestion">
                        <strong>💡 Suggestion:</strong> {issue.suggestion}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Suggestions */}
            {analysisData.aiSuggestions.length > 0 && (
              <div className="section-card">
                <h2>AI Optimization Suggestions</h2>
                <div className="suggestions-list">
                  {analysisData.aiSuggestions.map((suggestion, idx) => (
                    <div key={idx} className="suggestion-item">
                      <h4>{suggestion.title}</h4>
                      <p>{suggestion.description}</p>
                      {suggestion.example && (
                        <pre className="code-block"><code>{suggestion.example}</code></pre>
                      )}
                      <div className="impact-badge">✨ {suggestion.impact}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Static Analysis Tab */}
        {activeTab === 'static' && (
          <div className="tab-panel">
            <div className="section-card">
              <h2>Static Code Analysis</h2>
              <div className="analysis-details">
                <div className="detail-row">
                  <span className="detail-label">Time Complexity:</span>
                  <span className="detail-value">{analysisData.staticAnalysis.timeComplexity}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Space Complexity:</span>
                  <span className="detail-value">{analysisData.staticAnalysis.spaceComplexity}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Loops Detected:</span>
                  <span className="detail-value">{analysisData.staticAnalysis.loops}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Recursion Depth:</span>
                  <span className="detail-value">{analysisData.staticAnalysis.recursionDepth}</span>
                </div>
              </div>

              <h3 style={{ marginTop: '2rem' }}>Patterns Detected</h3>
              <div className="patterns-list">
                {analysisData.staticAnalysis.patterns.map((pattern, idx) => (
                  <span key={idx} className="pattern-badge">{pattern}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Analysis Tab */}
        {activeTab === 'dynamic' && (
          <div className="tab-panel">
            <div className="section-card">
              <h2>Dynamic Code Analysis</h2>
              <p className="tab-description">
                Actual runtime measurements with different input sizes
              </p>

              <div className="performance-table">
                <table>
                  <thead>
                    <tr>
                      <th>Input Size</th>
                      <th>Execution Time (ms)</th>
                      <th>Complexity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysisData.dynamicAnalysis.performanceData.map((data, idx) => (
                      <tr key={idx}>
                        <td>{data.inputSize}</td>
                        <td>{data.executionTime.toFixed(2)} ms</td>
                        <td>{analysisData.dynamicAnalysis.timeComplexity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="chart-placeholder">
                <svg width="100%" height="300" viewBox="0 0 400 300">
                  <text x="200" y="150" textAnchor="middle" fill="#94a3b8">
                    Performance Graph - Implementation coming soon
                  </text>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* Source Code Tab */}
        {activeTab === 'code' && (
          <div className="tab-panel">
            <div className="section-card">
              <h2>Source Code</h2>
              <pre className="code-block"><code>{analysisData.code}</code></pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalysisDetail