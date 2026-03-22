import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, History, Home } from 'lucide-react';
import './Navbar.css';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <Code2 size={28} />
          <span>CodeOptima</span>
        </Link>

        <ul className="nav-menu">
          <li className="nav-item">
            <Link to="/" className="nav-link">
              <Home size={18} />
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/analyzer" className="nav-link">
              <Code2 size={18} />
              Analyzer
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/history" className="nav-link">
              <History size={18} />
              History
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
