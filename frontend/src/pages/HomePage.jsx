import React from 'react'
import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            CodeOptima
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Advanced code analysis tool to optimize your code performance and identify bottlenecks
          </p>
          <Link
            to="/analyzer"
            className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 px-8 rounded-lg hover:opacity-90 transition-all duration-200"
          >
            Start Analyzing
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-8 text-white border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-200">
            <div className="text-4xl font-bold text-blue-400 mb-4">⚡</div>
            <h3 className="text-2xl font-bold mb-3">Fast Analysis</h3>
            <p className="text-gray-300">
              Get instant insights into your code performance with our advanced algorithms
            </p>
          </div>

          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-8 text-white border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-200">
            <div className="text-4xl font-bold text-purple-400 mb-4">🎯</div>
            <h3 className="text-2xl font-bold mb-3">Accurate Results</h3>
            <p className="text-gray-300">
              Comprehensive analysis covering time complexity, space complexity, and more
            </p>
          </div>

          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-8 text-white border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-200">
            <div className="text-4xl font-bold text-pink-400 mb-4">📊</div>
            <h3 className="text-2xl font-bold mb-3">Actionable Insights</h3>
            <p className="text-gray-300">
              Get detailed suggestions to improve your code quality and performance
            </p>
          </div>
        </div>

        <div className="mt-20 bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-12 border border-white border-opacity-20">
          <h2 className="text-3xl font-bold text-white mb-6">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-600 w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h4 className="text-white font-bold mb-2">Paste Your Code</h4>
              <p className="text-gray-300">
                Enter your code in any supported programming language
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-600 w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h4 className="text-white font-bold mb-2">Analyze</h4>
              <p className="text-gray-300">
                Our AI-powered engine analyzes your code in seconds
              </p>
            </div>
            <div className="text-center">
              <div className="bg-pink-600 w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h4 className="text-white font-bold mb-2">Get Insights</h4>
              <p className="text-gray-300">
                Receive detailed analysis and optimization suggestions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
