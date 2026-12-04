// src/components/Navbar/Navbar.jsx
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaUserCircle, FaSun, FaMoon, FaBars, FaTimes } from 'react-icons/fa';
import { useTheme } from '../../context/themeContext';
import { useAuth } from '../../context/authContext';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false); // for the phone menu

  const closeMenu = () => setMenuOpen(false);

  // Go to the home page, then scroll down to the New Arrivals section
  const handleNewArrivalsClick = () => {
    closeMenu();
    navigate('/');
    setTimeout(() => {
      document.getElementById('new-arrivals-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        HONDA
      </Link>

      {/* Hamburger button: only visible on small screens (see responsive.css) */}
      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
      </button>

      {/* On phones this block slides open when menuOpen is true */}
      <div className={`nav-menu ${menuOpen ? 'open' : ''}`}>
        <div className="nav-links">
          <NavLink to="/models" onClick={closeMenu}>Models</NavLink>
          <button className="nav-link-btn" onClick={handleNewArrivalsClick}>New Arrivals</button>
          <NavLink to="/build" onClick={closeMenu}>Build &amp; Price</NavLink>
          <NavLink to="/dealerships" onClick={closeMenu}>Dealerships</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
        </div>

        <div className="nav-auth">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? <FaSun size={20} /> : <FaMoon size={20} />}
          </button>

          {user ? (
            <>
              <Link to="/account" className="nav-user" onClick={closeMenu}>
                <FaUserCircle size={22} /> {user.username}
              </Link>
              <button className="logout-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="login-icon" onClick={closeMenu} aria-label="Log in">
              <FaUserCircle size={28} />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
