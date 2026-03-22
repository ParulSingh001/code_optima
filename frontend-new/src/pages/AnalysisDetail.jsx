import { useState, useEffect } from 'react'
import '../styles/pages.css'
import '../styles/analysis-detail.css'

const AnalysisDetail = ({ analysisId, navigateTo }) => {
  const [analysisData, setAnalysisData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        // Mock data - replace with actual API call
        const mockData = {
          id: analysisId,
          name: 'Quick Sort Algorithm',
          language: 'python',
          code: `def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[0]
    less = [x for x in arr[1:] if x <= pivot]
    greater = [x for x in arr[1:] if x > pivot]
    return quick_sort(less) + [pivot] + quick_sort(greater)`,
          timestamp: '2024-01-15T10:30:00',
          staticAnalysis: {
            timeComplexity: 'O(n log n)',
            spaceComplexity: 'O(log n)',
            patterns: ['Divide and Conquer', 'Recursion'],
            loops: 1,
            recursionDepth: 'O(log n)',
          },
          dynamicAnalysis: {
            timeComplexity: 'O(n log n)',
            spaceComplexity: 'O(log n)',
            performanceData: [
              { inputSize: 100, executionTime: 0.5 },
              { inputSize: 1000, executionTime: 7.2 },
              { inputSize: 10000, executionTime: 95.4 },
              { inputSize: 100000, executionTime: 1240.5 },
            ]
          },
          issues: [
            {
              name: 'Pivot Selection',
              severity: 'medium',
              description: 'Using first element as pivot can lead to O(n²) in worst case when array is already sorted.',
              line: 4,
              suggestion: 'Consider using random pivot or median-of-three strategy'
            },
            {
              name: 'Memory Usage',
              severity: 'low',
              description: 'Creating new lists in each recursive call increases space complexity.',
              line: 6,
              suggestion: 'Implement in-place sorting for better space efficiency'
            }
          ],
          aiSuggestions: [
            {
              title: 'Use Random Pivot',
              description: 'Randomizing pivot selection avoids worst-case O(n²) complexity',
              example: 'import random\npivot = random.choice(arr)',
              impact: 'Improves worst-case complexity'
            },
            {
              title: 'Implement In-Place Sorting',
              description: 'Modify the algorithm to sort in-place instead of creating new arrays',
              example: 'def quick_sort_inplace(arr, low, high):\n    # partition logic',
              impact: 'Reduces space complexity from O(n) to O(log n)'
            },
            {
              title: 'Use Built-in Sort for Small Arrays',
              description: 'Switch to insertion sort for small sub-arrays (< 10 elements)',
              example: 'if len(arr) < 10:\n    return insertion_sort(arr)',
              impact: 'Improves practical performance'
            }
          ]
        }

        setAnalysisData(mockData)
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