import { useState, useEffect } from 'react'
import '../styles/pages.css'
import '../styles/history.css'

const AnalysisHistory = ({ navigateTo }) => {
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        // Fetch from backend API
        const mockData = [
          {
            id: 1,
            name: 'Quick Sort Algorithm',
            language: 'python',
            timeComplexity: 'O(n log n)',
            spaceComplexity: 'O(log n)',
            status: 'completed',
            timestamp: '2024-01-15T10:30:00',
            issues: 2,
            suggestions: 1
          },
          {
            id: 2,
            name: 'Binary Search',
            language: 'javascript',
            timeComplexity: 'O(log n)',
            spaceComplexity: 'O(1)',
            status: 'completed',
            timestamp: '2024-01-14T14:20:00',
            issues: 0,
            suggestions: 0
          },
          {
            id: 3,
            name: 'Bubble Sort',
            language: 'cpp',
            timeComplexity: 'O(n²)',
            spaceComplexity: 'O(1)',
            status: 'completed',
            timestamp: '2024-01-13T09:15:00',
            issues: 1,
            suggestions: 2
          },
          {
            id: 4,
            name: 'Dynamic Programming - Fibonacci',
            language: 'python',
            timeComplexity: 'O(n)',
            spaceComplexity: 'O(n)',
            status: 'completed',
            timestamp: '2024-01-12T16:45:00',
            issues: 0,
            suggestions: 1
          },
          {
            id: 5,
            name: 'Graph DFS Traversal',
            language: 'java',
            timeComplexity: 'O(V + E)',
            spaceComplexity: 'O(V)',
            status: 'completed',
            timestamp: '2024-01-11T11:30:00',
            issues: 1,
            suggestions: 0
          }
        ]

        setAnalyses(mockData)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching history:', error)
        setLoading(false)
      }
    }

    fetchHistory()
  }, [])

  const filteredAnalyses = analyses.filter(analysis => {
    const matchesSearch = analysis.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filter === 'all' || analysis.status === filter
    return matchesSearch && matchesFilter
  })

  const getComplexityBadgeClass = (complexity) => {
    if (complexity.includes('n²') || complexity.includes('n³')) return 'badge-warning'
    if (complexity.includes('n log n')) return 'badge-success'
    if (complexity.includes('log n') || complexity.includes('1)')) return 'badge-success'
    return 'badge-info'
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this analysis?')) {
      setAnalyses(analyses.filter(a => a.id !== id))
    }
  }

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
              placeholder="Search analyses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-buttons">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Completed
            </button>
          </div>
        </div>
      </div>

      {/* Analyses List */}
      {loading ? (
        <div className="loading">Loading analysis history...</div>
      ) : filteredAnalyses.length === 0 ? (
        <div className="empty-state-card">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
            <path d="M20 21H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h4l2-3h4l2 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
          <h3>No analyses found</h3>
          <p>Try adjusting your filters or search term</p>
        </div>
      ) : (
        <div className="analyses-grid">
          {filteredAnalyses.map((analysis) => (
            <div key={analysis.id} className="analysis-card">
              <div className="card-top">
                <div className="analysis-title">
                  <h3>{analysis.name}</h3>
                  <span className="language-badge">{analysis.language}</span>
                </div>
                <button
                  className="btn-action-menu"
                  title="Delete"
                  onClick={() => handleDelete(analysis.id)}
                >
                  ⋮
                </button>
              </div>

              <div className="card-content">
                <div className="complexity-row">
                  <div className="complexity-col">
                    <label>Time Complexity</label>
                    <span className={`badge ${getComplexityBadgeClass(analysis.timeComplexity)}`}>
                      {analysis.timeComplexity}
                    </span>
                  </div>
                  <div className="complexity-col">
                    <label>Space Complexity</label>
                    <span className={`badge ${getComplexityBadgeClass(analysis.spaceComplexity)}`}>
                      {analysis.spaceComplexity}
                    </span>
                  </div>
                </div>

                <div className="stats-row">
                  <div className="stat">
                    <span className="stat-icon">⚠️</span>
                    <span>{analysis.issues} issues</span>
                  </div>
                  <div className="stat">
                    <span className="stat-icon">💡</span>
                    <span>{analysis.suggestions} suggestions</span>
                  </div>
                </div>

                <div className="timestamp">
                  {new Date(analysis.timestamp).toLocaleDateString()} at{' '}
                  {new Date(analysis.timestamp).toLocaleTimeString()}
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
          ))}
        </div>
      )}
    </div>
  )
}

export default AnalysisHistory