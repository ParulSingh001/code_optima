import React from 'react'
import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-white text-2xl font-bold hover:text-blue-100 transition-colors">
            CodeOptima
          </Link>
          <div className="flex gap-6">
            <Link to="/" className="text-white hover:text-blue-100 transition-colors font-medium">
              Home
            </Link>
            <Link to="/analyzer" className="text-white hover:text-blue-100 transition-colors font-medium">
              Analyzer
            </Link>
            <Link to="/history" className="text-white hover:text-blue-100 transition-colors font-medium">
              History
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
