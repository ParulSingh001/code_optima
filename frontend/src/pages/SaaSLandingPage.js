import React, { useState, useEffect } from 'react';
import { ArrowRight, Code2, Zap, Brain, Lock, CheckCircle, Github, Twitter, Linkedin } from 'lucide-react';
import './SaaSLandingPage.css';

function SaaSLandingPage() {
  const [scrollY, setScrollY] = useState(0);
  const [demoCode, setDemoCode] = useState(`def fibonacci(n):
    if n <= 1:
        return n
    return fib(n-1) + fib(n-2)`);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="saas-landing">
      {/* ===== NAVIGATION ===== */}
      <nav className={`navbar ${scrollY > 50 ? 'scrolled' : ''}`}>
        <div className="navbar-container">
          <div className="navbar-logo">
            <Code2 size={28} />
            <span>CodeOptima</span>
          </div>
          <div className="navbar-links">
            <a href="#features">Features</a>
            <a href="#demo">Demo</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#pricing">Pricing</a>
            <button className="navbar-cta">Sign In</button>
          </div>
        </div>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section className="hero">
        <div className="hero-background">
          <div className="grid-pattern"></div>
          <div className="gradient-blur blur-1"></div>
          <div className="gradient-blur blur-2"></div>
        </div>

        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot"></span>
            AI-Powered Code Analysis
          </div>

          <h1 className="hero-title">
            Understand Your Code <br />
            <span className="gradient-text">in Seconds with AI</span>
          </h1>

          <p className="hero-subtitle">
            Get instant insights into time & space complexity, detect bottlenecks, and receive AI-powered optimization suggestions. Perfect for interviews, learning, and production code.
          </p>

          <div className="hero-ctas">
            <button className="btn btn-primary">
              <span>Analyze Your Code</span>
              <ArrowRight size={20} />
            </button>
            <button className="btn btn-secondary">
              <span>View Live Demo</span>
            </button>
          </div>

          <div className="hero-trust">
            <div className="trust-item">
              <CheckCircle size={18} />
              <span>Supports Python, Java, C++</span>
            </div>
            <div className="trust-item">
              <Lock size={18} />
              <span>No code stored • Secure analysis</span>
            </div>
            <div className="trust-item">
              <Zap size={18} />
              <span>Real-time results</span>
            </div>
          </div>
        </div>

        <div className="hero-demo-preview">
          <div className="demo-card">
            <div className="demo-header">
              <div className="demo-dot"></div>
              <div className="demo-dot"></div>
              <div className="demo-dot"></div>
            </div>
            <div className="demo-input">
              <span className="demo-label">Input</span>
              <code>{demoCode}</code>
            </div>
          </div>
        </div>
      </section>

      {/* ===== LIVE DEMO SECTION ===== */}
      <section className="demo-section" id="demo">
        <div className="section-header">
          <h2>See It In Action</h2>
          <p>Real analysis of actual code in real-time</p>
        </div>

        <div className="demo-container">
          <div className="demo-input-panel">
            <div className="panel-header">
              <span>Code Input</span>
              <span className="lang-badge">Python</span>
            </div>
            <textarea 
              className="code-input"
              value={demoCode}
              onChange={(e) => setDemoCode(e.target.value)}
              spellCheck="false"
            />
            <button className="analyze-btn">
              <Zap size={18} />
              Analyze Code
            </button>
          </div>

          <div className="demo-output-panel">
            <div className="panel-header">
              <span>Analysis Results</span>
            </div>
            
            <div className="result-card complexity-card">
              <div className="result-label">Time Complexity</div>
              <div className="result-value">O(2<sup>n</sup>)</div>
              <div className="result-description">Exponential - very inefficient</div>
            </div>

            <div className="result-card complexity-card">
              <div className="result-label">Space Complexity</div>
              <div className="result-value">O(n)</div>
              <div className="result-description">Linear call stack depth</div>
            </div>

            <div className="bottleneck-card">
              <div className="result-label">🚨 Bottleneck Detected</div>
              <p className="bottleneck-text">Recursive call without memoization causes exponential time complexity</p>
            </div>

            <div className="suggestion-card">
              <div className="result-label">💡 AI Suggestion</div>
              <p className="suggestion-text">
                Use dynamic programming or memoization to reduce time complexity from O(2<sup>n</sup>) to O(n)
              </p>
              <div className="suggestion-code">
                <code>@cache<br/>def fibonacci(n):<br/>    # implementation</code>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section className="features" id="features">
        <div className="section-header">
          <h2>Powerful Features</h2>
          <p>Everything you need to write better code</p>
        </div>

        <div className="features-grid">
          <div className="feature-card featured">
            <div className="feature-badge">Most Popular</div>
            <div className="feature-icon complexity-icon">
              <Brain size={32} />
            </div>
            <h3>AI-Powered Analysis</h3>
            <p>Get intelligent insights into your code's performance with cutting-edge AI algorithms</p>
            <ul className="feature-list">
              <li>Automatic complexity detection</li>
              <li>Pattern recognition</li>
              <li>Optimization recommendations</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon bottleneck-icon">
              <Zap size={32} />
            </div>
            <h3>Bottleneck Detection</h3>
            <p>Instantly identify performance bottlenecks and inefficient patterns</p>
            <ul className="feature-list">
              <li>Nested loops detection</li>
              <li>Recursion analysis</li>
              <li>Severity scoring</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon performance-icon">
              <Zap size={32} />
            </div>
            <h3>Real-Time Metrics</h3>
            <p>View execution time, memory usage, and empirical complexity analysis</p>
            <ul className="feature-list">
              <li>Live execution tracking</li>
              <li>Memory profiling</li>
              <li>Empirical O() analysis</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon structure-icon">
              <Code2 size={32} />
            </div>
            <h3>Data Structures</h3>
            <p>Get recommendations for better data structures to optimize your code</p>
            <ul className="feature-list">
              <li>Structure suggestions</li>
              <li>Comparison charts</li>
              <li>Implementation tips</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon learning-icon">
              <Brain size={32} />
            </div>
            <h3>Learning Mode</h3>
            <p>Educational insights to help you understand complexity analysis better</p>
            <ul className="feature-list">
              <li>Detailed explanations</li>
              <li>Examples & comparisons</li>
              <li>Interview prep tips</li>
            </ul>
          </div>

          <div className="feature-card">
            <div className="feature-icon security-icon">
              <Lock size={32} />
            </div>
            <h3>Privacy First</h3>
            <p>Your code never gets stored. Analysis happens in a secure sandbox</p>
            <ul className="feature-list">
              <li>Sandboxed execution</li>
              <li>Zero data logs</li>
              <li>GDPR compliant</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS SECTION ===== */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-header">
          <h2>How It Works</h2>
          <p>4 simple steps to analyze your code</p>
        </div>

        <div className="steps-container">
          <div className="step">
            <div className="step-number">01</div>
            <div className="step-icon">
              <Code2 size={40} />
            </div>
            <h3>Paste Your Code</h3>
            <p>Enter your Python, Java, or C++ code in our editor. Any snippet works!</p>
            <div className="step-feature">✨ Syntax highlighting included</div>
          </div>

          <div className="step-connector"></div>

          <div className="step">
            <div className="step-number">02</div>
            <div className="step-icon">
              <Zap size={40} />
            </div>
            <h3>Select Language</h3>
            <p>Choose from Python, Java, or C++ for accurate analysis</p>
            <div className="step-feature">✨ Auto-detection available</div>
          </div>

          <div className="step-connector"></div>

          <div className="step">
            <div className="step-number">03</div>
            <div className="step-icon">
              <Brain size={40} />
            </div>
            <h3>AI Analyzes</h3>
            <p>Our AI performs static and dynamic analysis in real-time</p>
            <div className="step-feature">✨ Results in milliseconds</div>
          </div>

          <div className="step-connector"></div>

          <div className="step">
            <div className="step-number">04</div>
            <div className="step-icon">
              <CheckCircle size={40} />
            </div>
            <h3>Get Results</h3>
            <p>Receive detailed metrics and actionable optimization suggestions</p>
            <div className="step-feature">✨ Instant recommendations</div>
          </div>
        </div>
      </section>

      {/* ===== LANGUAGES SECTION ===== */}
      <section className="languages">
        <div className="section-header">
          <h2>Supported Languages</h2>
          <p>Write in your language, get results instantly</p>
        </div>

        <div className="languages-grid">
          <div className="language-card">
            <div className="lang-icon python-icon">🐍</div>
            <h4>Python</h4>
            <p>Full AST parsing with detailed analysis</p>
            <span className="status-badge ready">Fully Supported</span>
          </div>

          <div className="language-card">
            <div className="lang-icon java-icon">☕</div>
            <h4>Java</h4>
            <p>Pattern matching and syntax tree analysis</p>
            <span className="status-badge ready">Fully Supported</span>
          </div>

          <div className="language-card">
            <div className="lang-icon cpp-icon">⚙️</div>
            <h4>C++</h4>
            <p>Regex-based syntax and complexity analysis</p>
            <span className="status-badge ready">Fully Supported</span>
          </div>

          <div className="language-card">
            <div className="lang-icon js-icon">📘</div>
            <h4>JavaScript</h4>
            <p>Support coming in Q2 2024</p>
            <span className="status-badge coming">Coming Soon</span>
          </div>

          <div className="language-card">
            <div className="lang-icon go-icon">🐹</div>
            <h4>Go</h4>
            <p>Support coming in Q3 2024</p>
            <span className="status-badge coming">Coming Soon</span>
          </div>

          <div className="language-card">
            <div className="lang-icon rust-icon">🦀</div>
            <h4>Rust</h4>
            <p>Support coming in Q4 2024</p>
            <span className="status-badge coming">Coming Soon</span>
          </div>
        </div>
      </section>

      {/* ===== WHY USE CODEOPTIMA SECTION ===== */}
      <section className="why-use">
        <div className="section-header">
          <h2>Why Use CodeOptima?</h2>
          <p>Real benefits for developers at every level</p>
        </div>

        <div className="benefits-grid">
          <div className="benefit-card">
            <div className="benefit-number">1</div>
            <h4>Ace Coding Interviews</h4>
            <p>Instantly verify complexity of your solutions. Know exactly what O() notation to use</p>
          </div>

          <div className="benefit-card">
            <div className="benefit-number">2</div>
            <h4>Optimize Production Code</h4>
            <p>Find and fix performance bottlenecks before they impact your users</p>
          </div>

          <div className="benefit-card">
            <div className="benefit-number">3</div>
            <h4>Learn Better</h4>
            <p>Understand why your code is slow and how to make it faster with AI guidance</p>
          </div>

          <div className="benefit-card">
            <div className="benefit-number">4</div>
            <h4>Save Debugging Time</h4>
            <p>Identify issues before running the code. Know exactly where to optimize</p>
          </div>

          <div className="benefit-card">
            <div className="benefit-number">5</div>
            <h4>Beginner Friendly</h4>
            <p>Clear explanations help you learn complexity analysis from scratch</p>
          </div>

          <div className="benefit-card">
            <div className="benefit-number">6</div>
            <h4>Production Ready</h4>
            <p>Trusted by developers and teams at leading tech companies</p>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS SECTION ===== */}
      <section className="testimonials">
        <div className="section-header">
          <h2>Loved by Developers</h2>
          <p>See what developers are saying</p>
        </div>

        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="stars">⭐⭐⭐⭐⭐</div>
            <p>"CodeOptima helped me ace my Google interview. I could verify my solutions instantly!"</p>
            <div className="testimonial-author">
              <div className="author-avatar">AJ</div>
              <div>
                <div className="author-name">Arjun Joshi</div>
                <div className="author-role">Software Engineer @ Google</div>
              </div>
            </div>
          </div>

          <div className="testimonial-card">
            <div className="stars">⭐⭐⭐⭐⭐</div>
            <p>"Finally a tool that explains WHY my code is slow, not just that it is. Game changer!"</p>
            <div className="testimonial-author">
              <div className="author-avatar">SP</div>
              <div>
                <div className="author-name">Sarah Patel</div>
                <div className="author-role">Full Stack Developer</div>
              </div>
            </div>
          </div>

          <div className="testimonial-card">
            <div className="stars">⭐⭐⭐⭐⭐</div>
            <p>"Our team uses this to review code before deployment. Saves us hours of debugging."</p>
            <div className="testimonial-author">
              <div className="author-avatar">MK</div>
              <div>
                <div className="author-name">Michael Kumar</div>
                <div className="author-role">Engineering Lead @ Startup</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECURITY SECTION ===== */}
      <section className="security">
        <div className="security-content">
          <h2>Privacy & Security First</h2>
          <p>Your code is precious. We treat it that way.</p>

          <div className="security-features">
            <div className="security-item">
              <Lock size={24} />
              <h4>Never Stored</h4>
              <p>Your code is analyzed in memory and never persisted to disk or database</p>
            </div>

            <div className="security-item">
              <Lock size={24} />
              <h4>Sandboxed Execution</h4>
              <p>All code runs in isolated environments completely separate from production</p>
            </div>

            <div className="security-item">
              <Lock size={24} />
              <h4>GDPR Compliant</h4>
              <p>Full compliance with data protection regulations worldwide</p>
            </div>

            <div className="security-item">
              <Lock size={24} />
              <h4>Zero Logs</h4>
              <p>We don't log your code, queries, or analysis results</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="final-cta">
        <h2>Ready to Optimize Your Code?</h2>
        <p>Join developers who write better, faster code</p>
        <button className="btn btn-primary btn-large">
          Start Analyzing Now
          <ArrowRight size={22} />
        </button>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>CodeOptima</h4>
            <p>AI-powered code complexity analyzer for developers</p>
          </div>

          <div className="footer-section">
            <h5>Product</h5>
            <ul>
              <li><a href="#features">Features</a></li>
              <li><a href="#demo">Demo</a></li>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#docs">Docs</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h5>Company</h5>
            <ul>
              <li><a href="#about">About</a></li>
              <li><a href="#blog">Blog</a></li>
              <li><a href="#careers">Careers</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h5>Legal</h5>
            <ul>
              <li><a href="#privacy">Privacy</a></li>
              <li><a href="#terms">Terms</a></li>
              <li><a href="#security">Security</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h5>Follow Us</h5>
            <div className="social-links">
              <a href="#github"><Github size={20} /></a>
              <a href="#twitter"><Twitter size={20} /></a>
              <a href="#linkedin"><Linkedin size={20} /></a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2024 CodeOptima. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default SaaSLandingPage;
