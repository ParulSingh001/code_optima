import React from 'react';
import { Link } from 'react-router-dom';
import './SaaSLandingPage.css';

export default function SaaSLandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-6xl md:text-7xl font-bold text-white mb-6">
            CodeOptima Pro
          </h1>
          <p className="text-2xl text-gray-300 mb-8">
            Enterprise-grade code analysis for modern development teams
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/analyzer"
              className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-4 px-10 rounded-lg hover:opacity-90 transition-all duration-200 text-lg text-center"
            >
              Try For Free
            </Link>
            <button type="button" className="inline-block border-2 border-white text-white font-bold py-4 px-10 rounded-lg hover:bg-white hover:text-purple-900 transition-all duration-200 text-lg cursor-pointer">
              Schedule Demo
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-white text-center mb-16">
          Powerful Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/*
            Feature items can be mapped from an array for scalability
          */}
          {['🚀 Lightning Fast', '🎯 Precision', '📊 Insights', '🔒 Secure'].map((feature, idx) => (
            <div
              key={idx}
              className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-8 text-white border border-white border-opacity-20 hover:bg-opacity-20 transition-all duration-200"
            >
              <div className="text-4xl mb-4">{feature.split(' ')[0]}</div>
              <h3 className="text-xl font-bold mb-2">{feature.split(' ').slice(1).join(' ')}</h3>
              <p className="text-gray-300">{/* Description can be added here */}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-white text-center mb-16">
          Pricing Plans
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/*
            Pricing plans can also be mapped from an array
          */}
          {['Starter', 'Professional', 'Enterprise'].map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-lg p-8 transition-all duration-200 ${
                plan === 'Professional'
                  ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-2xl transform scale-105'
                  : 'bg-white bg-opacity-10 backdrop-blur-lg border border-white border-opacity-20 text-white'
              }`}
            >
              <h3 className="text-2xl font-bold mb-2">{plan}</h3>
              <p className="text-3xl font-bold mb-6">{/* Price can be added here */}</p>
              <ul className="space-y-3 mb-8">
                {plan === 'Starter' && ['10 analyses/month', 'Basic metrics', 'Community support'].map((feature, fIdx) => (
                  <li key={fIdx} className="flex items-center">
                    <span className="mr-3">✓</span>
                    {feature}
                  </li>
                ))}
                {plan === 'Professional' && ['Unlimited analyses', 'Advanced metrics', 'Priority support', 'Team collaboration'].map((feature, fIdx) => (
                  <li key={fIdx} className="flex items-center">
                    <span className="mr-3">✓</span>
                    {feature}
                  </li>
                ))}
                {plan === 'Enterprise' && ['Dedicated support', 'Custom integrations', 'On-premises option', 'SLA guarantee'].map((feature, fIdx) => (
                  <li key={fIdx} className="flex items-center">
                    <span className="mr-3">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className={`w-full py-3 rounded-lg font-bold transition-all duration-200 cursor-pointer ${
                  plan === 'Professional'
                    ? 'bg-white text-purple-600 hover:opacity-90'
                    : 'border-2 border-white text-white hover:bg-white hover:text-purple-900'
                }`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-lg p-16 text-center border border-white border-opacity-20">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to optimize your code?
          </h2>
          <p className="text-gray-300 mb-8 text-lg">
            Join thousands of developers improving their code quality
          </p>
          <Link
            to="/analyzer"
            className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-4 px-10 rounded-lg hover:opacity-90 transition-all duration-200 text-lg"
          >
            Start Analyzing Now
          </Link>
        </div>
      </div>
    </div>
  );
}
