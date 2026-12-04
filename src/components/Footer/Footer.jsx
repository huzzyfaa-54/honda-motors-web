// src/components/Footer/Footer.jsx
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="premium-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <div className="footer-logo-container">
            <span className="footer-brand-name" style={{ fontSize: '1.5rem', letterSpacing: '4px' }}>
              HONDA
            </span>
          </div>
          <p className="footer-tagline">
            The Power of Dreams. Excellence in Japanese automotive engineering.
          </p>
        </div>

        <div className="footer-links-grid">
          <div className="footer-column">
            <h4>Models</h4>
            <ul>
              <li><Link to="/vehicle/1">Civic</Link></li>
              <li><Link to="/vehicle/2">Accord</Link></li>
              <li><Link to="/vehicle/3">CR-V</Link></li>
              <li><Link to="/vehicle/4">Pilot</Link></li>
              <li><Link to="/models">All Models</Link></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Shopping Tools</h4>
            <ul>
              <li><Link to="/build">Build &amp; Price</Link></li>
              <li><Link to="/models">Book a Test Drive</Link></li>
              <li><Link to="/dealerships">Find a Dealer</Link></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Account</h4>
            <ul>
              <li><Link to="/account">My Account</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
              <li><Link to="/about">About Honda</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Honda Motors Concept. All rights reserved.</p>
        <p className="footer-version">DBMS Platform v2.5</p>
      </div>
    </footer>
  );
};

export default Footer;
