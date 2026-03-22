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
import './AnalyzerPage.css';

function AnalyzerPage() {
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
    <div className="analyzer-page">
      <div className="analyzer-container">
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

          <div className="button-group">
            <button 
              className="btn btn-primary"
              onClick={handleAnalyze}
              disabled={isLoading || !code.trim()}
            >
              <Play size={18} />
              {isLoading ? 'Analyzing...' : 'Analyze Code'}
            </button>
            <button 
              className="btn btn-secondary"
              onClick={handleReset}
              disabled={isLoading}
            >
              <RotateCcw size={18} />
              Reset
            </button>
          </div>
        </div>

        {/* Right Panel - Results */}
        <div className="analyzer-panel right-panel">
          {isLoading ? (
            <LoadingSpinner message="Analyzing your code with AI..." />
          ) : analysisResults ? (
            <div className="results-container">
              <div className="results-header">
                <h2>Analysis Results</h2>
                <span className="result-timestamp">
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
              <div className="complexity-cards">
                <ComplexityCard
                  title="Time Complexity"
                  complexity={analysisResults.static_analysis?.time_complexity?.estimated_complexity || 'N/A'}
                  confidence={analysisResults.static_analysis?.time_complexity?.confidence || 0.75}
                  subtitle="Theoretical Analysis"
                  details={[
                    `Nested Loops: ${analysisResults.static_analysis?.time_complexity?.nested_loops || 0}`,
                    `Has Recursion: ${analysisResults.static_analysis?.time_complexity?.has_recursion ? 'Yes' : 'No'}`
                  ]}
                />
                
                <ComplexityCard
                  title="Space Complexity"
                  complexity={analysisResults.static_analysis?.space_complexity?.estimated_complexity || 'N/A'}
                  subtitle="Memory Usage"
                  details={[
                    `Data Structures: ${analysisResults.static_analysis?.space_complexity?.data_structures || 0}`
                  ]}
                />

                <ComplexityCard
                  title="Empirical Complexity"
                  complexity={analysisResults.dynamic_analysis?.empirical_complexity || 'Analyzing...'}
                  subtitle="Practical Measurement"
                  details={[
                    `Test Cases: ${analysisResults.dynamic_analysis?.test_results?.length || 0}`
                  ]}
                />
              </div>

              {/* Performance Graph */}
              {analysisResults.dynamic_analysis?.test_results && (
                <PerformanceGraph 
                  dynamicResults={analysisResults.dynamic_analysis.test_results}
                />
              )}

              {/* Bottlenecks */}
              <BottlenecksSection 
                bottlenecks={analysisResults.static_analysis?.bottlenecks}
              />

              {/* Suggestions */}
              <SuggestionsSection 
                suggestions={analysisResults.static_analysis?.suggestions}
                aiSuggestions={analysisResults.ai_suggestions}
              />

              {/* Data Structure Recommendations */}
              {analysisResults.data_structure_recommendations?.length > 0 && (
                <div className="recommendations-section">
                  <div className="section-header">
                    <BarChart3 size={24} className="icon-recommendation" />
                    <h3>Data Structure Recommendations</h3>
                  </div>
                  <div className="recommendations-list">
                    {analysisResults.data_structure_recommendations.map((rec, idx) => (
                      <div key={idx} className="recommendation-item">
                        <div className="rec-header">
                          <span className="rec-current">{rec.current}</span>
                          <span className="rec-arrow">→</span>
                          <span className="rec-suggested">{rec.suggested}</span>
                        </div>
                        <p className="rec-benefit">{rec.benefit}</p>
                        {rec.implementation && (
                          <code className="rec-code">{rec.implementation}</code>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <BarChart3 size={48} />
              <h3>No Analysis Yet</h3>
              <p>Enter your code and click "Analyze Code" to get started!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyzerPage;
