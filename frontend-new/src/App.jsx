import { useState } from 'react'
import './App.css'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import CodeAnalyzer from './pages/CodeAnalyzer'
import AnalysisHistory from './pages/AnalysisHistory'
import AnalysisDetail from './pages/AnalysisDetail'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [selectedAnalysisId, setSelectedAnalysisId] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const navigateTo = (page, analysisId = null) => {
    setCurrentPage(page)
    if (analysisId) {
      setSelectedAnalysisId(analysisId)
    }
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard navigateTo={navigateTo} />
      case 'analyzer':
        return <CodeAnalyzer navigateTo={navigateTo} analysisId={selectedAnalysisId} />
      case 'history':
        return <AnalysisHistory navigateTo={navigateTo} />
      case 'analysis-detail':
        return <AnalysisDetail analysisId={selectedAnalysisId} navigateTo={navigateTo} />
      default:
        return <Dashboard navigateTo={navigateTo} />
    }
  }

  return (
    <div className="app-container">
      <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
      <div className="app-content">
        <Sidebar isOpen={sidebarOpen} currentPage={currentPage} navigateTo={navigateTo} />
        <main className="main-content">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default App
