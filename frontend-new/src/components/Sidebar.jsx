import './Sidebar.css'

const Sidebar = ({ isOpen, currentPage, navigateTo }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'analyzer', label: 'Code Analyzer', icon: 'analyzer' },
    { id: 'history', label: 'Analysis History', icon: 'history' },
  ]

  const getIcon = (iconName) => {
    const icons = {
      dashboard: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"></rect>
          <rect x="14" y="3" width="7" height="7"></rect>
          <rect x="14" y="14" width="7" height="7"></rect>
          <rect x="3" y="14" width="7" height="7"></rect>
        </svg>
      ),
      analyzer: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5 12 3"></polyline>
          <polyline points="12 12 20 7.5"></polyline>
          <polyline points="12 12 12 21"></polyline>
          <polyline points="12 12 4 7.5"></polyline>
        </svg>
      ),
      history: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
      ),
    }
    return icons[iconName] || null
  }

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <nav className="sidebar-nav">
        <div className="nav-section">
          <h3 className="nav-title">Menu</h3>
          <ul className="nav-menu">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                  onClick={() => navigateTo(item.id)}
                >
                  <span className="nav-icon">{getIcon(item.icon)}</span>
                  <span className="nav-label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <div className="sidebar-footer">
        <div className="footer-info">
          <p>CodeOptima v1.0</p>
          <small>AI-Powered Code Analysis</small>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar