import { useState, useEffect } from 'react'
import '../styles/pages.css'
import '../styles/analyzer.css'

const CodeAnalyzer = ({ navigateTo, analysisId = null }) => {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('python')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('static')
  const [dynamicLoading, setDynamicLoading] = useState(false)
  const [dynamicError, setDynamicError] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  const languages = ['python', 'java', 'cpp']
  const STORAGE_KEY = 'codeoptima_analyses'

  const normalizeAiSuggestions = (items) => {
    if (!Array.isArray(items)) {
      return []
    }

    return items
      .map((item) => {
        if (typeof item === 'string') {
          const text = item.trim()
          if (!text) return null
          return {
            title: 'Optimization',
            description: text,
            example: null,
          }
        }

        if (!item || typeof item !== 'object') {
          return null
        }

        const description = (item.suggestion || item.text || item.message || '').toString().trim()
        if (!description) return null

        return {
          title: (item.category || 'Optimization').toString().trim() || 'Optimization',
          description,
          example: null,
        }
      })
      .filter(Boolean)
  }

  const readStoredAnalyses = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (err) {
      return []
    }
  }

  const writeStoredAnalyses = (items) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }

  const deriveNameFromCode = (source) => {
    const firstLine = source.split('\n').find((line) => line.trim())
    if (!firstLine) return 'Untitled Analysis'
    return firstLine.trim().slice(0, 60)
  }

  const saveAnalysisRecord = (record) => {
    const existing = readStoredAnalyses()
    writeStoredAnalyses([record, ...existing])
  }

  const updateAnalysisRecord = (id, updater) => {
    const existing = readStoredAnalyses()
    const updated = existing.map((item) => {
      if (item.id !== id) return item
      return updater(item)
    })
    writeStoredAnalyses(updated)
  }

  const toFriendlyRateLimit = (message) => {
    if (!message) return message
    const normalized = message.toLowerCase()
    if (normalized.includes('429') || normalized.includes('rate limit')) {
      return 'Rate limit reached. Please try again in a moment.'
    }
    return message
  }

  useEffect(() => {
    if (!analysisId) return
    const stored = readStoredAnalyses()
    const match = stored.find((item) => String(item.id) === String(analysisId))
    if (!match) return

    setCode(match.code || '')
    setLanguage(match.language || 'python')
    setAnalysisResult(null)
    setError('')
    setDynamicError('')
  }, [analysisId])

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError('Please enter some code to analyze')
      return
    }

    setLoading(true)
    setError('')
    setAnalysisResult(null)
    setDynamicError('')
    setAiError('')

    try {
      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: language,
        }),
      })

      let data = null
      try {
        data = await response.json()
      } catch (parseError) {
        data = null
      }

      if (!response.ok) {
        const message = data?.error || 'Analysis failed'
        throw new Error(message)
      }
      if (data.status !== 'success') {
        throw new Error(data.error || 'Analysis failed')
      }

      const staticAnalysis = data.static_analysis || {}
      const dynamicAnalysis = data.dynamic_analysis || {}
      const testResults = (dynamicAnalysis.test_results || []).map((result) => ({
        inputSize: result.input_size,
        executionTime: result.execution_time,
        success: result.success,
        error: result.error,
      }))
      const timeComplexity = staticAnalysis.time_complexity?.estimated_complexity || 'Unknown'
      const spaceComplexity = staticAnalysis.space_complexity?.estimated_complexity || 'Unknown'

      const issues = (staticAnalysis.bottlenecks || []).map((issue) => ({
        severity: issue.severity || 'medium',
        name: issue.type || 'Potential bottleneck',
        description: issue.message || 'Potential performance issue detected',
      }))

      const suggestions = normalizeAiSuggestions([])

      const analysisId = Date.now()
      const createdAt = new Date().toISOString()
      const record = {
        id: analysisId,
        name: deriveNameFromCode(code),
        language: language,
        timeComplexity: timeComplexity,
        spaceComplexity: spaceComplexity,
        status: 'completed',
        timestamp: createdAt,
        issues: issues.length,
        suggestions: suggestions.length,
        code: code,
        static_analysis: staticAnalysis,
        dynamic_analysis: {
          status: dynamicAnalysis.status || 'pending',
          empirical_complexity: dynamicAnalysis.empirical_complexity || 'Unavailable',
          test_results: testResults,
        },
        ai_suggestions: [],
        ai_status: 'pending',
      }

      saveAnalysisRecord(record)

      setAnalysisResult({
        id: analysisId,
        time_complexity: timeComplexity,
        space_complexity: spaceComplexity,
        issues: issues,
        suggestions: suggestions,
        ai_error: null,
        static_analysis: staticAnalysis,
        patterns: [],
        dynamic_analysis: {
          status: dynamicAnalysis.status || 'pending',
          empirical_complexity: dynamicAnalysis.empirical_complexity || 'Unavailable',
          test_results: testResults,
        },
      })
      setActiveTab('static')
    } catch (err) {
      setError('Error analyzing code: ' + err.message)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setCode('')
    setAnalysisResult(null)
    setError('')
    setDynamicError('')
    setAiError('')
  }

  const handleTabChange = (tabName) => {
    setActiveTab(tabName)
    if (tabName === 'dynamic') {
      triggerDynamicAnalysis()
    }
    if (tabName === 'ai') {
      triggerAiSuggestions()
    }
  }

  const triggerAiSuggestions = async () => {
    if (!analysisResult || aiLoading) {
      return
    }

    if (analysisResult.suggestions && analysisResult.suggestions.length > 0) {
      return
    }

    setAiLoading(true)
    setAiError('')
    try {
      const response = await fetch('http://localhost:5000/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: language,
          static_analysis: analysisResult?.static_analysis,
        }),
      })


      let data = null
      try {
        data = await response.json()
      } catch (parseError) {
        data = null
      }

      if (!response.ok) {
        const message = data?.error || 'AI suggestions failed'
        throw new Error(message)
      }
      if (data.status !== 'success') {
        throw new Error(data.error || 'AI suggestions failed')
      }

      const suggestions = normalizeAiSuggestions(data.ai_suggestions)
      setAnalysisResult((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          suggestions: suggestions,
          ai_error: toFriendlyRateLimit(data.ai_error || null),
        }
      })

      if (analysisResult?.id) {
        updateAnalysisRecord(analysisResult.id, (item) => ({
          ...item,
          ai_suggestions: data.ai_suggestions || [],
          suggestions: suggestions.length,
        }))
      }
    } catch (err) {
      const message = err.message || 'AI suggestions failed'
      setAiError(toFriendlyRateLimit(message))
      setAnalysisResult((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          ai_error: toFriendlyRateLimit(message),
        }
      })
    } finally {
      setAiLoading(false)
    }
  }

  const triggerDynamicAnalysis = async () => {
    if (!analysisResult || dynamicLoading) {
      return
    }

    const existingResults = analysisResult.dynamic_analysis?.test_results || []
    if (existingResults.length > 0) {
      return
    }

    setDynamicLoading(true)
    setDynamicError('')
    try {
      const response = await fetch('http://localhost:5000/api/dynamic', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          language: language,
        }),
      })

      let data = null
      try {
        data = await response.json()
      } catch (parseError) {
        data = null
      }

      if (!response.ok) {
        const message = data?.error || 'Dynamic analysis failed'
        throw new Error(message)
      }
      if (data.status !== 'success') {
        throw new Error(data.error || 'Dynamic analysis failed')
      }

      const dynamicAnalysis = data.dynamic_analysis || {}
      const testResults = (dynamicAnalysis.test_results || []).map((result) => ({
        inputSize: result.input_size,
        executionTime: result.execution_time,
        success: result.success,
        error: result.error,
      }))

      setAnalysisResult((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          dynamic_analysis: {
            status: 'complete',
            empirical_complexity: dynamicAnalysis.empirical_complexity || 'Unavailable',
            test_results: testResults,
          },
        }
      })
      if (analysisResult?.id) {
        updateAnalysisRecord(analysisResult.id, (item) => ({
          ...item,
          dynamic_analysis: {
            status: 'complete',
            empirical_complexity: dynamicAnalysis.empirical_complexity || 'Unavailable',
            test_results: testResults,
          },
        }))
      }
      if (data.dynamic_error) {
        setDynamicError(toFriendlyRateLimit(data.dynamic_error))
      }
    } catch (err) {
      setDynamicError(toFriendlyRateLimit(err.message || 'Dynamic analysis failed'))
      if (analysisResult?.id) {
        updateAnalysisRecord(analysisResult.id, (item) => ({
          ...item,
          dynamic_analysis: {
            ...(item.dynamic_analysis || {}),
            status: 'error',
          },
        }))
      }
      setAnalysisResult((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          dynamic_analysis: {
            ...(prev.dynamic_analysis || {}),
            status: 'error',
          },
        }
      })
    } finally {
      setDynamicLoading(false)
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Code Analyzer</h1>
        <p>Paste your code and analyze its performance characteristics</p>
      </div>

      <div className="analyzer-layout">
        {/* Input Section */}
        <div className="input-section">
          <div className="section-card">
            <div className="card-header">
              <h3>Source Code</h3>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="language-select"
              >
                {languages.map(lang => (
                  <option key={lang} value={lang}>
                    {lang.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              className="code-editor"
              placeholder="Paste your code here..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
            />

            {error && <div className="error-message">{error}</div>}

            <div className="button-group">
              <button 
                className="btn btn-primary"
                onClick={handleAnalyze}
                disabled={loading}
              >
                {loading ? 'Analyzing...' : 'Analyze Code'}
              </button>
              <button 
                className="btn btn-secondary"
                onClick={handleClear}
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="results-section">
          <div className="results-tabs">
            <button
              className={`results-tab ${activeTab === 'static' ? 'active' : ''}`}
              onClick={() => handleTabChange('static')}
            >
              Static Analysis
            </button>
            <button
              className={`results-tab ${activeTab === 'dynamic' ? 'active' : ''}`}
              onClick={() => handleTabChange('dynamic')}
            >
              Dynamic Analysis
              {dynamicLoading && <span className="tab-indicator">Loading</span>}
            </button>
            <button
              className={`results-tab ${activeTab === 'ai' ? 'active' : ''}`}
              onClick={() => handleTabChange('ai')}
            >
              AI Suggestions
              {aiLoading && <span className="tab-indicator">Loading</span>}
            </button>
          </div>

          {!analysisResult && !loading && (
            <div className="empty-state">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"></path>
              </svg>
              <p>Paste your code and click "Analyze Code" to get started</p>
            </div>
          )}

          {loading && (
            <div className="loading-state">
              <div className="loader"></div>
              <p>Analyzing your code...</p>
            </div>
          )}

          {analysisResult && (
            <div className="analysis-results">
              {activeTab === 'static' && (
                <>
                  <div className="result-card">
                    <h3>Complexity Analysis</h3>
                    <div className="complexity-grid">
                      <div className="complexity-item">
                        <label>Time Complexity</label>
                        <div className="complexity-value">{analysisResult.time_complexity || 'Calculating...'}</div>
                      </div>
                      <div className="complexity-item">
                        <label>Space Complexity</label>
                        <div className="complexity-value">{analysisResult.space_complexity || 'Calculating...'}</div>
                      </div>
                    </div>
                  </div>

                  {analysisResult.issues && analysisResult.issues.length > 0 && (
                    <div className="result-card">
                      <h3>Detected Issues</h3>
                      <div className="issues-list">
                        {analysisResult.issues.map((issue, index) => (
                          <div key={index} className={`issue-item issue-${issue.severity}`}>
                            <span className="issue-icon">⚠️</span>
                            <div className="issue-content">
                              <p className="issue-title">{issue.name}</p>
                              <p className="issue-description">{issue.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysisResult.patterns && analysisResult.patterns.length > 0 && (
                    <div className="result-card">
                      <h3>Algorithm Patterns Detected</h3>
                      <div className="patterns-list">
                        {analysisResult.patterns.map((pattern, index) => (
                          <div key={index} className="pattern-badge">
                            {pattern}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'dynamic' && (
                <div className="result-card">
                  <h3>Dynamic Analysis</h3>
                  {dynamicLoading && (
                    <div className="loading-state">
                      <div className="loader"></div>
                      <p>Running dynamic analysis...</p>
                    </div>
                  )}
                  {dynamicError && !dynamicLoading && (
                    <div className="dynamic-warning">
                      {dynamicError}
                    </div>
                  )}
                  {!analysisResult.dynamic_analysis.test_results.some((result) => result.success) && (
                    <div className="dynamic-warning">
                      Dynamic execution is not supported for this language yet.
                    </div>
                  )}
                  <div className="dynamic-summary">
                    <label>Empirical Complexity</label>
                    <div className="dynamic-value">
                      {analysisResult.dynamic_analysis.empirical_complexity}
                    </div>
                  </div>

                  <div className="performance-graph">
                    {(analysisResult.dynamic_analysis.test_results || []).map((result, index) => {
                      const maxTime = Math.max(
                        1,
                        ...(analysisResult.dynamic_analysis.test_results || []).map((item) => item.executionTime || 0)
                      )
                      const width = result.executionTime
                        ? Math.max(4, (result.executionTime / maxTime) * 100)
                        : 4
                      const label = result.inputSize ?? 'N/A'
                      return (
                        <div key={index} className="performance-row">
                          <div className="performance-label">Input {label}</div>
                          <div className="performance-bar">
                            <span style={{ width: `${width}%` }}></span>
                          </div>
                          <div className="performance-time">
                            {result.executionTime ? `${result.executionTime.toFixed(4)}s` : 'N/A'}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="performance-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Input Size</th>
                          <th>Execution Time (s)</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(analysisResult.dynamic_analysis.test_results || []).map((result, index) => (
                          <tr key={index}>
                            <td>{result.inputSize ?? 'N/A'}</td>
                            <td>{result.executionTime ? result.executionTime.toFixed(4) : 'N/A'}</td>
                            <td>{result.success ? 'OK' : result.error || 'Failed'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <>
                  {aiLoading && (
                    <div className="result-card">
                      <h3>AI Suggestions</h3>
                      <div className="loading-state">
                        <div className="loader"></div>
                        <p>Loading AI suggestions...</p>
                      </div>
                    </div>
                  )}
                  {aiError && !aiLoading && (
                    <div className="result-card">
                      <h3>AI Status</h3>
                      <p className="empty-note">{aiError}</p>
                    </div>
                  )}
                  {analysisResult.ai_error && (
                    <div className="result-card">
                      <h3>AI Status</h3>
                      <p className="empty-note">{analysisResult.ai_error}</p>
                    </div>
                  )}
                  {analysisResult.suggestions && analysisResult.suggestions.length > 0 ? (
                    <div className="result-card">
                      <h3>Optimization Suggestions</h3>
                      <div className="suggestions-list">
                        {analysisResult.suggestions.map((suggestion, index) => (
                          <div key={index} className="suggestion-item">
                            <span className="suggestion-icon">💡</span>
                            <div className="suggestion-content">
                              <p className="suggestion-title">{suggestion.title}</p>
                              <p className="suggestion-description">{suggestion.description}</p>
                              {suggestion.example && (
                                <pre className="suggestion-example"><code>{suggestion.example}</code></pre>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : !aiLoading && !aiError ? (
                    <div className="result-card">
                      <h3>Optimization Suggestions</h3>
                      <p className="empty-note">No AI suggestions available for this code yet.</p>
                    </div>
                  ) : null}
                </>
              )}

              <button 
                className="btn btn-primary"
                onClick={() => navigateTo('history')}
              >
                View Analysis History
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CodeAnalyzer