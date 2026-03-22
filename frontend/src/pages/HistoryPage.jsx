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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-800 mb-12">Analysis History</h1>
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-12">Analysis History</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {analysisHistory.map((item, index) => (
            <div key={item.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-gray-800">Analysis #{index + 1}</h3>
                <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  {item.language.toUpperCase()}
                </span>
              </div>

              <div className="space-y-3 mb-4 text-sm">
                <div>
                  <p className="text-gray-600">Time Complexity</p>
                  <p className="text-gray-900 font-semibold">
                    {item.results?.static_analysis?.time_complexity?.estimated_complexity || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Space Complexity</p>
                  <p className="text-gray-900 font-semibold">
                    {item.results?.static_analysis?.space_complexity?.estimated_complexity || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Bottlenecks Found</p>
                  <p className="text-gray-900 font-semibold">
                    {item.results?.static_analysis?.bottlenecks?.length || 0}
                  </p>
                </div>
                {item.timestamp && (
                  <div>
                    <p className="text-gray-600">Analyzed</p>
                    <p className="text-gray-900 font-semibold">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <button
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-2 rounded-lg hover:opacity-90 transition-all duration-200 cursor-pointer"
                  onClick={() => handleLoadAnalysis(item)}
                  type="button"
                >
                  View Details
                </button>
                <button
                  className="ml-2 p-2 text-gray-500 hover:text-gray-700"
                  onClick={() => handleDeleteItem(index)}
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HistoryPage;
