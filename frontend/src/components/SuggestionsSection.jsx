import React from 'react';
import { Lightbulb } from 'lucide-react';

export default function SuggestionsSection({ suggestions = [], aiSuggestions = [] }) {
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
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Suggestions</h3>
        <p className="text-gray-500">No suggestions at this time.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center mb-4">
        <Lightbulb size={24} className="text-yellow-500 mr-2" />
        <h3 className="text-xl font-bold text-gray-800">Optimization Suggestions</h3>
      </div>

      <div className="space-y-3">
        {allSuggestions.map((suggestion, idx) => (
          <div 
            key={idx} 
            className={`border-l-4 p-4 rounded ${suggestion.source === 'ai' ? 'border-blue-600 bg-blue-50' : 'border-gray-300'}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex space-x-2">
                <span className={`text-xs font-semibold rounded-full px-3 py-1 ${suggestion.source === 'ai' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                  {suggestion.source === 'ai' ? 'AI' : 'STATIC'}
                </span>
                {suggestion.category && (
                  <span className="text-xs font-semibold rounded-full px-3 py-1 bg-green-100 text-green-800">
                    {suggestion.category}
                  </span>
                )}
              </div>
              <span className={`text-xs font-medium ${suggestion.priority === 'high' ? 'text-red-600' : 'text-gray-500'}`}>
                {suggestion.priority.charAt(0).toUpperCase() + suggestion.priority.slice(1)}
              </span>
            </div>
            <p className="text-gray-800 mt-2">{suggestion.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
