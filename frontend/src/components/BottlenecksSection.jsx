import React from 'react'

export default function BottlenecksSection({ bottlenecks }) {
  if (!bottlenecks || bottlenecks.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Bottlenecks</h3>
        <p className="text-gray-500">No bottlenecks detected. Great code!</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Bottlenecks</h3>
      <div className="space-y-3">
        {bottlenecks.map((bottleneck, index) => (
          <div key={index} className="border-l-4 border-red-600 bg-red-50 p-4 rounded">
            <p className="text-red-900 font-semibold text-sm">{bottleneck.type}</p>
            <p className="text-red-700 text-sm mt-1">{bottleneck.description}</p>
            {bottleneck.line && (
              <p className="text-red-600 text-xs mt-2">Line: {bottleneck.line}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
