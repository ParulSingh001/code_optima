import React from 'react';
import { Lightbulb } from 'lucide-react';
import './SuggestionsSection.css';

function SuggestionsSection({ suggestions = [], aiSuggestions = [] }) {
  const allSuggestions = [
    ...suggestions.map(s => ({ text: s, source: 'static', priority: 'medium' })),
    ...(aiSuggestions || []).map(s => ({
      text: typeof s === 'string' ? s : s.suggestion,
      source: 'ai',
      priority: s.priority || 'medium',
      category: s.category
    }))
  ];

  if (allSuggestions.length === 0) {
    return null;
  }

  return (
    <div className="suggestions-section">
      <div className="section-header">
        <Lightbulb size={24} className="icon-suggestion" />
        <h3>Optimization Suggestions</h3>
      </div>

      <div className="suggestions-list">
        {allSuggestions.map((suggestion, idx) => (
          <div 
            key={idx} 
            className={`suggestion-item priority-${suggestion.priority}`}
          >
            <div className="suggestion-badge">
              <span className={`source-badge source-${suggestion.source}`}>
                {suggestion.source === 'ai' ? 'AI' : 'STATIC'}
              </span>
              {suggestion.category && (
                <span className="category-badge">{suggestion.category}</span>
              )}
            </div>
            <p className="suggestion-text">{suggestion.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SuggestionsSection;
