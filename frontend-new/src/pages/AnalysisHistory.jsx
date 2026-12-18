import { useEffect, useState } from 'react'
import { deleteAnalysis, listAnalyses } from '../services/api'
import { LANGUAGES, complexityBadgeClass, languageLabel } from '../utils/format'
import '../styles/pages.css'
import '../styles/history.css'

const PAGE_SIZE = 50

const AnalysisHistory = ({ navigateTo }) => {
  const [analyses, setAnalyses] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [languageFilter, setLanguageFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  // Searching and filtering happen in the database. The request waits 300 ms after
  // the last keystroke ("debounce"), so typing a word sends one request, not one per letter.
  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(() => {
      setLoading(true)
      listAnalyses({
        search: searchTerm.trim(),
        language: languageFilter === 'all' ? '' : languageFilter,
        limit: PAGE_SIZE,
      })
        .then((page) => {
          if (cancelled) return
          setAnalyses(page.items)
          setTotal(page.total)
          setError('')
        })
        .catch((err) => !cancelled && setError(err.message))
        .finally(() => !cancelled && setLoading(false))
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [searchTerm, languageFilter])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this analysis from your history? This cannot be undone.')) return
    try {
      await deleteAnalysis(id)
      setAnalyses((current) => current.filter((analysis) => analysis.id !== id))
      setTotal((count) => count - 1)
    } catch (err) {
      setError(err.message)
    }
  }

  const isFiltered = searchTerm.trim() !== '' || languageFilter !== 'all'

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Analysis History</h1>
        <p>View and manage your previous code analyses</p>
      </div>

      {/* Filters Section */}
      <div className="section-card">
        <div className="filters-container">
          <div className="search-box">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search by name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-buttons">
            {['all', ...LANGUAGES].map((id) => (
              <button
                key={id}
                className={`filter-btn ${languageFilter === id ? 'active' : ''}`}
                onClick={() => setLanguageFilter(id)}
              >
                {id === 'all' ? 'All' : languageLabel(id)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analyses List */}
      {error && <div className="error-message">{error}</div>}

      {loading && analyses.length === 0 ? (
        <div className="loading">Loading analysis history...</div>
      ) : analyses.length === 0 ? (
        <div className="empty-state-card">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
            <path d="M20 21H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h4l2-3h4l2 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
          <h3>{isFiltered ? 'No analyses match your search' : 'No analyses yet'}</h3>
          <p>{isFiltered ? 'Try another search term or language filter.' : 'Every analysis you run is saved here.'}</p>
        </div>
      ) : (
        <>
        <p className="meta-line">
          Showing {analyses.length} of {total} {total === 1 ? 'analysis' : 'analyses'}
        </p>
        <div className="analyses-grid">
          {analyses.map((analysis) => {
            return (
            <div key={analysis.id} className="analysis-card">
              <div className="card-top">
                <div className="analysis-title">
                  <h3>{analysis.name}</h3>
                  <span className="language-badge">{languageLabel(analysis.language)}</span>
                </div>
                <button
                  className="btn-action-menu"
                  title="Delete analysis"
                  onClick={() => handleDelete(analysis.id)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                    <path d="M10 11v6"></path>
                    <path d="M14 11v6"></path>
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
                  </svg>
                </button>
              </div>

              <div className="card-content">
                <div className="complexity-row">
                  <div className="complexity-col">
                    <label>Time Complexity</label>
                    <span className={`badge ${complexityBadgeClass(analysis.time_complexity)}`}>
                      {analysis.time_complexity}
                    </span>
                  </div>
                  <div className="complexity-col">
                    <label>Space Complexity</label>
                    <span className={`badge ${complexityBadgeClass(analysis.space_complexity)}`}>
                      {analysis.space_complexity}
                    </span>
                  </div>
                </div>

                <div className="stats-row">
                  <div className="stat">
                    <span className="stat-icon">⚠️</span>
                    <span>{analysis.issue_count} {analysis.issue_count === 1 ? 'issue' : 'issues'}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-icon">💡</span>
                    <span>{analysis.ai_suggestion_count} AI {analysis.ai_suggestion_count === 1 ? 'suggestion' : 'suggestions'}</span>
                  </div>
                </div>

                <div className="timestamp">
                  {new Date(analysis.created_at).toLocaleDateString()} at{' '}
                  {new Date(analysis.created_at).toLocaleTimeString()}
                </div>
              </div>

              <div className="card-footer">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigateTo('analysis-detail', analysis.id)}
                >
                  View Details
                </button>
              </div>
            </div>
            )
          })}
        </div>
        </>
      )}
    </div>
  )
}

export default AnalysisHistory