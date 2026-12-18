import { useEffect, useState } from 'react'
import PerformanceChart from '../components/PerformanceChart'
import ReasonList from '../components/ReasonList'
import { MAX_CODE_LENGTH, analyzeCode, getAiSuggestions, getAnalysis, runDynamicAnalysis } from '../services/api'
import { LANGUAGES, languageLabel, nameFromCode } from '../utils/format'
import '../styles/pages.css'
import '../styles/analyzer.css'

const PLACEHOLDER = `Paste a Python, Java or C++ snippet.

To measure real running time (Python only), define solve(data), e.g.:

def solve(nums):
    return sorted(nums)`

const METHOD_LABELS = { 'python-ast': 'Python syntax tree (AST)', 'pattern-scan': 'Loop and bracket pattern scan' }

const CodeAnalyzer = ({ navigateTo, analysisId = null }) => {
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('python')
  // `result` is one saved analysis record. It keeps its own copy of the code it
  // analyzed, so editing the editor afterwards never mixes old results with new code.
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('static')
  const [dynamicLoading, setDynamicLoading] = useState(false)
  const [dynamicError, setDynamicError] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  // Opened from History: load the saved analysis from the server and restore everything.
  useEffect(() => {
    if (!analysisId) return
    let cancelled = false // ignore the answer if the user navigates away before it arrives
    setLoading(true)
    getAnalysis(analysisId)
      .then((record) => {
        if (cancelled) return
        setCode(record.code)
        setLanguage(record.language)
        setResult(record)
        setActiveTab('static')
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [analysisId])

  /** Change one part of the current result (the backend has already saved it). */
  const updateResult = (id, changes) => {
    // Ignore late answers for an analysis that is no longer on screen.
    setResult((previous) => (previous && previous.id === id ? { ...previous, ...changes } : previous))
  }

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError('Please paste some code to analyze.')
      return
    }
    if (code.length > MAX_CODE_LENGTH) {
      setError(`Code is too long (${code.length.toLocaleString()} characters). The limit is ${MAX_CODE_LENGTH.toLocaleString()}.`)
      return
    }

    setLoading(true)
    setError('')
    setDynamicError('')
    setAiError('')
    try {
      const data = await analyzeCode(code, language)
      // Same shape as GET /api/history/<id>, so restored and fresh results render the same way.
      setResult({
        id: data.analysis_id,
        name: nameFromCode(code),
        language,
        code,
        created_at: data.created_at,
        static_analysis: data.static_analysis,
        dynamic_analysis: null,
        ai: null,
      })
      setActiveTab('static')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const loadDynamic = async (record) => {
    if (dynamicLoading || record.dynamic_analysis || record.language !== 'python') return
    setDynamicLoading(true)
    setDynamicError('')
    try {
      const data = await runDynamicAnalysis(record.code, record.language, record.id)
      updateResult(record.id, { dynamic_analysis: { ...data.dynamic_analysis, error: data.dynamic_error || null } })
    } catch (err) {
      setDynamicError(err.message)
    } finally {
      setDynamicLoading(false)
    }
  }

  const loadAi = async (record) => {
    if (aiLoading || record.ai) return
    setAiLoading(true)
    setAiError('')
    try {
      const data = await getAiSuggestions(record.code, record.language, record.static_analysis, record.id)
      updateResult(record.id, {
        ai: { suggestions: data.ai_suggestions || [], error: data.ai_error || null, provider: data.ai_provider || null },
      })
    } catch (err) {
      setAiError(err.message)
    } finally {
      setAiLoading(false)
    }
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (!result) return
    if (tab === 'dynamic') loadDynamic(result)
    if (tab === 'ai') loadAi(result)
  }

  const handleClear = () => {
    setCode('')
    setResult(null)
    setError('')
    setDynamicError('')
    setAiError('')
  }

  const codeChanged = result && (code !== result.code || language !== result.language)
  const staticAnalysis = result?.static_analysis || {}
  const time = staticAnalysis.time_complexity || {}
  const space = staticAnalysis.space_complexity || {}
  const bottlenecks = staticAnalysis.bottlenecks || []
  const staticTips = staticAnalysis.suggestions || []
  const dynamic = result?.dynamic_analysis
  const ai = result?.ai

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Code Analyzer</h1>
        <p>Estimate time and space complexity, measure real running time, and get optimization suggestions.</p>
      </div>

      <div className="analyzer-layout">
        {/* Input */}
        <div className="input-section">
          <div className="section-card">
            <div className="card-header">
              <h3>Source Code</h3>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className="language-select">
                {LANGUAGES.map((id) => (
                  <option key={id} value={id}>{languageLabel(id)}</option>
                ))}
              </select>
            </div>

            <textarea
              className="code-editor"
              placeholder={PLACEHOLDER}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
            />
            <p className={`char-count ${code.length > MAX_CODE_LENGTH ? 'over-limit' : ''}`}>
              {code.length.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()} characters
            </p>

            {error && <div className="error-message">{error}</div>}

            <div className="button-group">
              <button className="btn btn-primary" onClick={handleAnalyze} disabled={loading}>
                {loading ? 'Analyzing...' : 'Analyze Code'}
              </button>
              <button className="btn btn-secondary" onClick={handleClear} disabled={loading}>
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="results-section">
          <div className="results-tabs">
            <button className={`results-tab ${activeTab === 'static' ? 'active' : ''}`} onClick={() => handleTabChange('static')}>
              Static Analysis
            </button>
            <button className={`results-tab ${activeTab === 'dynamic' ? 'active' : ''}`} onClick={() => handleTabChange('dynamic')}>
              Runtime Measurement
              {dynamicLoading && <span className="tab-indicator">Running</span>}
            </button>
            <button className={`results-tab ${activeTab === 'ai' ? 'active' : ''}`} onClick={() => handleTabChange('ai')}>
              AI Suggestions
              {aiLoading && <span className="tab-indicator">Loading</span>}
            </button>
          </div>

          {!result && !loading && (
            <div className="empty-state">
              <p>Paste your code and click "Analyze Code" to get started.</p>
            </div>
          )}

          {loading && (
            <div className="loading-state">
              <div className="loader"></div>
              <p>Analyzing your code...</p>
            </div>
          )}

          {result && !loading && (
            <div className="analysis-results">
              {codeChanged && (
                <div className="dynamic-warning">
                  You edited the code after this analysis. Click "Analyze Code" to refresh the results.
                </div>
              )}

              {/* ---------------- Static ---------------- */}
              {activeTab === 'static' && (
                <>
                  <div className="result-card">
                    <h3>Complexity Estimate</h3>
                    <div className="complexity-grid">
                      <div className="complexity-item">
                        <label>Time Complexity</label>
                        <div className="complexity-value">{time.estimated_complexity}</div>
                      </div>
                      <div className="complexity-item">
                        <label>Space Complexity</label>
                        <div className="complexity-value">{space.estimated_complexity}</div>
                      </div>
                    </div>
                    <ReasonList title="Why this time complexity?" reasons={time.reasons} />
                    <ReasonList title="Why this space complexity?" reasons={space.reasons} />
                    {time.method && (
                    <p className="meta-line">
                      Max loop nesting: {time.nested_loops} · Recursive calls: {time.recursive_call_sites} ·
                      Method: {METHOD_LABELS[time.method] || time.method}
                    </p>
                    )}
                  </div>

                  <div className="result-card">
                    <h3>Performance Issues</h3>
                    {bottlenecks.length === 0 ? (
                      <p className="empty-note">No performance issues detected.</p>
                    ) : (
                      <div className="issues-list">
                        {bottlenecks.map((issue) => (
                          <div key={`${issue.type}-${issue.line}`} className={`issue-item issue-${issue.severity}`}>
                            <span className="issue-icon">⚠️</span>
                            <div className="issue-content">
                              <p className="issue-title">Line {issue.line} · {issue.severity} severity</p>
                              <p className="issue-description">{issue.message}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {staticTips.length > 0 && (
                      <ReasonList title="How to improve" reasons={staticTips} />
                    )}
                  </div>
                </>
              )}

              {/* ---------------- Dynamic ---------------- */}
              {activeTab === 'dynamic' && (
                <div className="result-card">
                  <h3>Runtime Measurement</h3>
                  {result.language !== 'python' ? (
                    <p className="empty-note">Runtime measurement is available for Python code only.</p>
                  ) : dynamicLoading ? (
                    <div className="loading-state">
                      <div className="loader"></div>
                      <p>Running your code with growing inputs (n = 8, 16, 32 ...). This can take up to a minute.</p>
                    </div>
                  ) : dynamicError ? (
                    <>
                      <div className="error-message">{dynamicError}</div>
                      <button className="btn btn-secondary" onClick={() => loadDynamic(result)}>Try Again</button>
                    </>
                  ) : dynamic ? (
                    <>
                      {dynamic.error && <div className="dynamic-warning">{dynamic.error}</div>}
                      <div className="dynamic-summary">
                        <label>Measured complexity</label>
                        <div className="dynamic-value">{dynamic.empirical_complexity}</div>
                      </div>
                      {dynamic.growth_exponent !== null && dynamic.growth_exponent !== undefined && (
                        <p className="meta-line">
                          Running time grows like n<sup>{dynamic.growth_exponent}</sup> (slope of log(time) against log(n)).
                        </p>
                      )}
                      {dynamic.input_expression && (
                        <p className="meta-line">
                          Input: <code>{dynamic.input_expression}</code> ({dynamic.input_source === 'ai' ? 'generated by AI' : 'default rule'})
                        </p>
                      )}
                      <PerformanceChart results={dynamic.test_results} />
                    </>
                  ) : null}
                </div>
              )}

              {/* ---------------- AI ---------------- */}
              {activeTab === 'ai' && (
                <div className="result-card">
                  <h3>Optimization Suggestions</h3>
                  {aiLoading ? (
                    <div className="loading-state">
                      <div className="loader"></div>
                      <p>Asking the AI for suggestions. Free models can take up to a minute.</p>
                    </div>
                  ) : aiError ? (
                    <>
                      <div className="error-message">{aiError}</div>
                      <button className="btn btn-secondary" onClick={() => loadAi(result)}>Try Again</button>
                    </>
                  ) : ai ? (
                    <>
                      {ai.error && <div className="dynamic-warning">{ai.error}</div>}
                      <div className="suggestions-list">
                        {ai.suggestions.map((item, index) => (
                          <div key={index} className="suggestion-item">
                            <span className={`badge priority-badge priority-${item.priority}`}>{item.priority}</span>
                            <div className="suggestion-content">
                              <p className="suggestion-title">{item.category}</p>
                              <p className="suggestion-description">{item.suggestion}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="meta-line">
                        {ai.provider ? `Generated by ${ai.provider}. AI output can be wrong: review it before applying.` : 'Rule-based suggestions from the static analysis.'}
                      </p>
                    </>
                  ) : null}
                </div>
              )}

              <button className="btn btn-secondary" onClick={() => navigateTo('history')}>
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
