import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, BarChart3, Brain, Code2, Sparkles, Target, Rocket, BookOpen, Lightbulb, Shield, Gauge } from 'lucide-react';
import './HomePage.css';

function HomePage() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="animated-blob blob-1"></div>
          <div className="animated-blob blob-2"></div>
          <div className="animated-blob blob-3"></div>
        </div>
        
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={16} />
            <span>Powered by Advanced Analysis</span>
          </div>
          
          <h1 className="hero-title">
            AI-Powered Code 
            <span className="gradient-text"> Complexity Analyzer</span>
          </h1>
          
          <p className="hero-subtitle">
            Analyze, optimize, and understand your code's performance with advanced AI-powered analysis. Get instant insights into time complexity, space usage, and optimization opportunities.
          </p>
          
          <div className="cta-buttons">
            <Link to="/analyzer" className="cta-button primary">
              <Rocket size={20} />
              Start Analyzing Now
              <ArrowRight size={20} />
            </Link>
            <Link to="/analyzer" className="cta-button secondary">
              <BookOpen size={20} />
              Learn More
            </Link>
          </div>

          <div className="stats-bar">
            <div className="stat">
              <span className="stat-value">1000+</span>
              <span className="stat-label">Analyses</span>
            </div>
            <div className="stat">
              <span className="stat-value">3</span>
              <span className="stat-label">Languages</span>
            </div>
            <div className="stat">
              <span className="stat-value">10+</span>
              <span className="stat-label">Metrics</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="section-header">
          <h2>Powerful Features</h2>
          <p>Everything you need to understand and optimize your code</p>
        </div>

        <div className="features-grid">
          <div className="feature-card premium">
            <div className="feature-badge">Popular</div>
            <div className="feature-icon gradient-icon">
              <BarChart3 size={28} />
            </div>
            <h3>Complexity Analysis</h3>
            <p>Get accurate O(n) notation for both time and space complexity with confidence scores</p>
            <ul className="feature-list">
              <li>Time Complexity Detection</li>
              <li>Space Analysis</li>
              <li>Confidence Scoring</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-warning">
              <Zap size={28} />
            </div>
            <h3>Bottleneck Detection</h3>
            <p>Automatically identify performance bottlenecks and inefficient patterns in your code</p>
            <ul className="feature-list">
              <li>Nested Loop Detection</li>
              <li>Recursion Analysis</li>
              <li>Severity Levels</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-brain">
              <Brain size={28} />
            </div>
            <h3>AI Suggestions</h3>
            <p>Receive intelligent, actionable optimization recommendations powered by AI</p>
            <ul className="feature-list">
              <li>Algorithm Improvements</li>
              <li>Pattern Recognition</li>
              <li>Best Practices</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-chart">
              <Gauge size={28} />
            </div>
            <h3>Performance Metrics</h3>
            <p>Visualize execution time and memory usage with interactive performance graphs</p>
            <ul className="feature-list">
              <li>Real-time Execution</li>
              <li>Memory Tracking</li>
              <li>Empirical Analysis</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-code">
              <Code2 size={28} />
            </div>
            <h3>Data Structures</h3>
            <p>Get recommendations for better data structures to improve your code efficiency</p>
            <ul className="feature-list">
              <li>Structure Suggestions</li>
              <li>Comparison Charts</li>
              <li>Implementation Tips</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon icon-shield">
              <Shield size={28} />
            </div>
            <h3>Secure Analysis</h3>
            <p>Your code is analyzed in a secure, isolated environment with no data storage</p>
            <ul className="feature-list">
              <li>Sandboxed Execution</li>
              <li>Privacy Protected</li>
              <li>No Data Logs</li>
            </ul>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="section-header">
          <h2>How It Works</h2>
          <p>Simple 4-step process to analyze your code</p>
        </div>

        <div className="steps">
          <div className="step-card">
            <div className="step-number">
              <span>1</span>
            </div>
            <div className="step-icon">
              <Code2 size={32} />
            </div>
            <h3>Paste Your Code</h3>
            <p>Enter your Python, Java, or C++ code in the editor. Any code snippet works!</p>
            <div className="step-feature">✨ Syntax Highlighting</div>
          </div>

          <div className="step-connector"></div>

          <div className="step-card">
            <div className="step-number">
              <span>2</span>
            </div>
            <div className="step-icon">
              <Target size={32} />
            </div>
            <h3>Select Language</h3>
            <p>Choose the programming language of your code from the dropdown menu</p>
            <div className="step-feature">✨ Multi-language Support</div>
          </div>

          <div className="step-connector"></div>

          <div className="step-card">
            <div className="step-number">
              <span>3</span>
            </div>
            <div className="step-icon">
              <Zap size={32} />
            </div>
            <h3>Run Analysis</h3>
            <p>Click analyze and watch as our AI performs comprehensive static and dynamic analysis</p>
            <div className="step-feature">✨ Real-time Processing</div>
          </div>

          <div className="step-connector"></div>

          <div className="step-card">
            <div className="step-number">
              <span>4</span>
            </div>
            <div className="step-icon">
              <Lightbulb size={32} />
            </div>
            <h3>Get Results</h3>
            <p>Receive detailed metrics, visualizations, and actionable optimization suggestions</p>
            <div className="step-feature">✨ Instant Insights</div>
          </div>
        </div>
      </section>

      {/* Languages Section */}
      <section className="supported-languages">
        <div className="section-header">
          <h2>Supported Languages</h2>
          <p>We support major programming languages with full analysis capabilities</p>
        </div>

        <div className="languages-grid">
          <div className="language-card">
            <div className="language-icon python-icon">
              <Code2 size={32} />
            </div>
            <h4>Python</h4>
            <p>Full AST parsing with detailed analysis</p>
            <span className="support-badge">Full Support</span>
          </div>

          <div className="language-card">
            <div className="language-icon java-icon">
              <Code2 size={32} />
            </div>
            <h4>Java</h4>
            <p>Pattern matching and regex analysis</p>
            <span className="support-badge">Full Support</span>
          </div>

          <div className="language-card">
            <div className="language-icon cpp-icon">
              <Code2 size={32} />
            </div>
            <h4>C++</h4>
            <p>Regex-based syntax analysis</p>
            <span className="support-badge">Full Support</span>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits">
        <div className="section-header">
          <h2>Why Choose CodeOptima?</h2>
          <p>The most powerful code analysis tool for developers</p>
        </div>

        <div className="benefits-grid">
          <div className="benefit-item">
            <div className="benefit-icon">⚡</div>
            <h4>Lightning Fast</h4>
            <p>Get instant analysis results in seconds, not minutes</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">🎯</div>
            <h4>Accurate</h4>
            <p>AI-powered detection with 95%+ accuracy</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">🔒</div>
            <h4>Secure</h4>
            <p>Your code is never stored or shared</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">📈</div>
            <h4>Actionable</h4>
            <p>Get specific recommendations you can implement</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">🎓</div>
            <h4>Educational</h4>
            <p>Learn algorithms and optimization techniques</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">🚀</div>
            <h4>Always Updated</h4>
            <p>Latest AI models and analysis algorithms</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="final-cta">
        <h2>Ready to Optimize Your Code?</h2>
        <p>Join developers who use CodeOptima to write better, faster code</p>
        <Link to="/analyzer" className="cta-button large">
          <Rocket size={22} />
          Start Your Free Analysis
          <ArrowRight size={22} />
        </Link>
      </section>
    </div>
  );
}

export default HomePage;
