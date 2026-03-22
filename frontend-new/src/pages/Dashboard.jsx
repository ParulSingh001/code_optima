import { useEffect, useState } from 'react'
import '../styles/pages.css'

const Dashboard = ({ navigateTo }) => {
  const [stats, setStats] = useState({
    totalAnalyses: 0,
    averageComplexity: 0,
    recentAnalyses: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch dashboard stats from backend
    const fetchStats = async () => {
      try {
        // This will be implemented based on backend API
        setStats({
          totalAnalyses: 12,
          averageComplexity: 'O(n log n)',
          recentAnalyses: [
            { id: 1, name: 'Quick Sort Algorithm', complexity: 'O(n log n)', timestamp: '2 hours ago' },
            { id: 2, name: 'Binary Search', complexity: 'O(log n)', timestamp: '5 hours ago' },
            { id: 3, name: 'Bubble Sort', complexity: 'O(n²)', timestamp: '1 day ago' },
          ]
        })
        setLoading(false)
      } catch (error) {
        console.error('Error fetching stats:', error)
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome to CodeOptima - Your AI-Powered Code Performance Analyzer</p>
      </div>

      <div className="dashboard-grid">
        {/* Hero Section */}
        <div className="hero-section">
          <div className="hero-content">
            <h2>Analyze Your Code Performance</h2>
            <p>Get instant insights about your code's efficiency, complexity, and optimization opportunities</p>
            <button className="btn btn-primary btn-large" onClick={() => navigateTo('analyzer')}>
              Start Analysis
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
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
              <p className="stat-value">{stats.totalAnalyses}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(236, 72, 153, 0.1)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2">
                <path d="M12 2v20M2 12h20"></path>
              </svg>
            </div>
            <div className="stat-content">
              <p className="stat-label">Avg Complexity</p>
              <p className="stat-value">{stats.averageComplexity}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
            </div>
            <div className="stat-content">
              <p className="stat-label">Improvements</p>
              <p className="stat-value">8</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Analyses */}
      <div className="section">
        <div className="section-header">
          <h2>Recent Analyses</h2>
          <button className="btn btn-secondary" onClick={() => navigateTo('history')}>
            View All
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading analyses...</div>
        ) : (
          <div className="analyses-table">
            <table>
              <thead>
                <tr>
                  <th>Code Name</th>
                  <th>Time Complexity</th>
                  <th>Status</th>
                  <th>Analyzed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentAnalyses.map((analysis) => (
                  <tr key={analysis.id}>
                    <td className="name-cell">{analysis.name}</td>
                    <td>{analysis.complexity}</td>
                    <td><span className="badge badge-success">Completed</span></td>
                    <td>{analysis.timestamp}</td>
                    <td>
                      <button 
                        className="btn-action"
                        onClick={() => navigateTo('analysis-detail', analysis.id)}
                      >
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

      {/* Features Section */}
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
            <p>Parse and analyze your code structure without execution</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              </svg>
            </div>
            <h3>Dynamic Analysis</h3>
            <p>Execute code with different inputs to measure real performance</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                <circle cx="12" cy="12" r="9"></circle>
                <polyline points="12 7 12 12 16 14"></polyline>
              </svg>
            </div>
            <h3>AI Optimization</h3>
            <p>Get intelligent suggestions for improving your code</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard