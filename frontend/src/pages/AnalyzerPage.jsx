import React, { useState, useEffect } from 'react';
import { useAnalysisStore } from '../store/analysisStore';
import CodeEditor from '../components/CodeEditor';
import ComplexityCard from '../components/ComplexityCard';
import BottlenecksSection from '../components/BottlenecksSection';
import SuggestionsSection from '../components/SuggestionsSection';
import PerformanceGraph from '../components/PerformanceGraph';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { Play, RotateCcw, BarChart3 } from 'lucide-react';

export default function AnalyzerPage() {
  const {
    code,
    language,
    isLoading,
    analysisResults,
    error,
    setCode,
    setLanguage,
    analyzeCode,
    clearResults,
    clearAll,
  } = useAnalysisStore();

  const [localError, setLocalError] = useState(null);

  const handleAnalyze = async () => {
    setLocalError(null);
    if (!code.trim()) {
      setLocalError('Please enter some code to analyze');
      return;
    }
    try {
      await analyzeCode(code, language);
    } catch (err) {
      setLocalError(err.message || 'Analysis failed');
    }
  };

  const handleReset = () => {
    clearAll();
    setLocalError(null);
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-12 text-center">
          Code Analyzer
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/2">
            {/* Left Panel - Code Input */}
            <div className="analyzer-panel left-panel">
              <div className="panel-header">
                <h2>Code Input</h2>
                <div className="language-selector">
                  <label>Language:</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    disabled={isLoading}
                    className="ml-2 p-2 border rounded"
                  >
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                  </select>
                </div>
              </div>

              <CodeEditor
                code={code}
                onChange={setCode}
                language={language}
                readOnly={false}
              />

              <div className="button-group flex gap-4 mt-4">
                <button
                  className="btn btn-primary flex-1 flex items-center justify-center p-3 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition"
                  onClick={handleAnalyze}
                  disabled={isLoading || !code.trim()}
                >
                  <Play size={18} className="mr-2" />
                  {isLoading ? 'Analyzing...' : 'Analyze Code'}
                </button>
                <button
                  className="btn btn-secondary flex-1 flex items-center justify-center p-3 bg-gray-300 text-gray-800 rounded shadow hover:bg-gray-400 transition"
                  onClick={handleReset}
                  disabled={isLoading}
                >
                  <RotateCcw size={18} className="mr-2" />
                  Reset
                </button>
              </div>
            </div>
          </div>

          <div className="lg:w-1/2">
            {/* Right Panel - Results */}
            {isLoading ? (
              <LoadingSpinner message="Analyzing your code with AI..." />
            ) : analysisResults ? (
              <div className="results-container bg-white rounded-lg shadow-lg p-8">
                <div className="results-header flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-semibold text-gray-800">
                    Analysis Results
                  </h2>
                  <span className="result-timestamp text-gray-500 text-sm">
                    {new Date().toLocaleTimeString()}
                  </span>
                </div>

                {displayError && (
                  <ErrorMessage
                    message={displayError}
                    onDismiss={() => setLocalError(null)}
                  />
                )}

                {/* Complexity Cards */}
                <div className="complexity-cards grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <ComplexityCard
                    title="Time Complexity"
                    complexity={
                      analysisResults.static_analysis?.time_complexity
                        ?.estimated_complexity || 'N/A'
                    }
                    confidence={
                      analysisResults.static_analysis?.time_complexity?.confidence ||
                      0.75
                    }
                    subtitle="Theoretical Analysis"
                    details={[
                      `Nested Loops: ${
                        analysisResults.static_analysis?.time_complexity
                          ?.nested_loops || 0
                      }`,
                      `Has Recursion: ${
                        analysisResults.static_analysis?.time_complexity
                          ?.has_recursion
                          ? 'Yes'
                          : 'No'
                      }`,
                    ]}
                  />

                  <ComplexityCard
                    title="Space Complexity"
                    complexity={
                      analysisResults.static_analysis?.space_complexity
                        ?.estimated_complexity || 'N/A'
                    }
                    subtitle="Memory Usage"
                    details={[
                      `Data Structures: ${
                        analysisResults.static_analysis?.space_complexity
                          ?.data_structures || 0
                      }`,
                    ]}
                  />

                  <ComplexityCard
                    title="Empirical Complexity"
                    complexity={
                      analysisResults.dynamic_analysis?.empirical_complexity ||
                      'Analyzing...'
                    }
                    subtitle="Practical Measurement"
                    details={[
                      `Test Cases: ${
                        analysisResults.dynamic_analysis?.test_results?.length || 0
                      }`,
                    ]}
                  />
                </div>

                {/* Performance Graph */}
                {analysisResults.dynamic_analysis?.test_results && (
                  <PerformanceGraph
                    dynamicResults={analysisResults.dynamic_analysis.test_results}
                    className="mb-6"
                  />
                )}

                {/* Bottlenecks */}
                <BottlenecksSection
                  bottlenecks={analysisResults.static_analysis?.bottlenecks}
                  className="mb-6"
                />

                {/* Suggestions */}
                <SuggestionsSection
                  suggestions={analysisResults.static_analysis?.suggestions}
                  aiSuggestions={analysisResults.ai_suggestions}
                  className="mb-6"
                />

                {/* Data Structure Recommendations */}
                {analysisResults.data_structure_recommendations?.length > 0 && (
                  <div className="recommendations-section">
                    <div className="section-header flex items-center mb-4">
                      <BarChart3 size={24} className="icon-recommendation mr-2" />
                      <h3 className="text-lg font-semibold text-gray-800">
                        Data Structure Recommendations
                      </h3>
                    </div>
                    <div className="recommendations-list space-y-4">
                      {analysisResults.data_structure_recommendations.map(
                        (rec, idx) => (
                          <div key={idx} className="recommendation-item bg-gray-50 p-4 rounded shadow">
                            <div className="rec-header flex justify-between items-center mb-2">
                              <span className="rec-current font-medium text-gray-800">
                                {rec.current}
                              </span>
                              <span className="rec-arrow text-gray-400">→</span>
                              <span className="rec-suggested font-medium text-gray-800">
                                {rec.suggested}
                              </span>
                            </div>
                            <p className="rec-benefit text-gray-600 text-sm mb-2">
                              {rec.benefit}
                            </p>
                            {rec.implementation && (
                              <code className="rec-code bg-gray-100 p-2 rounded block text-sm">
                                {rec.implementation}
                              </code>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-state bg-white rounded-lg shadow-lg p-8 text-center">
                <BarChart3 size={48} className="mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No Analysis Yet
                </h3>
                <p className="text-gray-500 text-lg">
                  Enter your code and click "Analyze Code" to get started!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
