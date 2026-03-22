import React, { useEffect } from 'react';
import { useAnalysisStore } from '../store/analysisStore';
import CodeEditor from '../components/CodeEditor';
import { Clock, Trash2 } from 'lucide-react';
import './HistoryPage.css';

function HistoryPage() {
  const { analysisHistory, setAnalysisHistory, clearResults } = useAnalysisStore();

  const handleLoadAnalysis = (historyItem) => {
    // Load the analysis from history
    clearResults();
    // You could implement full history loading here
  };

  const handleDeleteItem = (index) => {
    const newHistory = analysisHistory.filter((_, i) => i !== index);
    setAnalysisHistory(newHistory);
  };

  if (analysisHistory.length === 0) {
    return (
      <div className="history-page">
        <div className="empty-history">
          <Clock size={48} />
          <h2>No Analysis History</h2>
          <p>Your analysis history will appear here after you run your first analysis.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">
      <div className="history-header">
        <h1>Analysis History</h1>
        <p>Your recent code analyses</p>
      </div>

      <div className="history-list">
        {analysisHistory.map((item, index) => (
          <div key={item.id} className="history-item">
            <div className="history-item-header">
              <div className="item-info">
                <span className="language-tag">{item.language.toUpperCase()}</span>
                <time className="timestamp">
                  {new Date(item.timestamp).toLocaleString()}
                </time>
              </div>
              <button
                className="delete-button"
                onClick={() => handleDeleteItem(index)}
                title="Delete"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <div className="history-code-preview">
              <CodeEditor
                code={item.code}
                language={item.language}
                readOnly={true}
              />
            </div>

            {item.results && (
              <div className="history-results-summary">
                <div className="summary-item">
                  <span className="summary-label">Time Complexity:</span>
                  <code className="summary-value">
                    {item.results.static_analysis?.time_complexity?.estimated_complexity || 'N/A'}
                  </code>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Space Complexity:</span>
                  <code className="summary-value">
                    {item.results.static_analysis?.space_complexity?.estimated_complexity || 'N/A'}
                  </code>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Bottlenecks Found:</span>
                  <span className="summary-value">
                    {item.results.static_analysis?.bottlenecks?.length || 0}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default HistoryPage;
