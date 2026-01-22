import React, { useState, useEffect } from 'react';
import { FaBars, FaTimes, FaDownload } from 'react-icons/fa';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [atHome, setAtHome] = useState(true);

  // Theme toggle
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Scroll effect and detect home section
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
      setAtHome(window.scrollY < 80);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <header className={`site-header ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="nav-container">
        {/* Logo / Text */}
        <a href="#about" className="portfolio-logo">
          {atHome ? (
            <span className="portfolio-text">MyPortfolio</span>
          ) : (
            <img
              src="/pictures/SPLAH.logo.png"
              alt="Andrew Yashua Logo"
              className="logo-image"
            />
          )}
        </a>

        {/* Hamburger menu */}
        <div className="mobile-menu-icon" onClick={toggleMenu}>
          {isOpen ? <FaTimes /> : <FaBars />}
        </div>

        {/* Nav Links */}
        <div className={`header-nav ${isOpen ? 'active' : ''}`}>
          <a href="#home" className="nav-button" onClick={toggleMenu}>Home</a>
          <a href="#about" className="nav-button" onClick={toggleMenu}>About</a>
          <a href="#skills" className="nav-button" onClick={toggleMenu}>Skills</a>
          <a href="#projects" className="nav-button" onClick={toggleMenu}>Projects</a>
          <a href="#contact" className="nav-button" onClick={toggleMenu}>Contact</a>

          {/* Resume Button */}
<a
  href="/my-resume.pdf"
  download="andrewresume.pdf"
  className="nav-button resume-btn"
>
  Resume <FaDownload size={12} style={{ marginLeft: '5px' }} />
</a>


          {/* Theme toggle */}
          <div className="theme-switch-wrapper">
            <label className="theme-switch" htmlFor="checkbox">
              <input
                type="checkbox"
                id="checkbox"
                onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')}
                checked={theme === 'dark'}
              />
              <div className="slider round"></div>
            </label>
          </div>
        </div>
      </nav>

      {/* Inline styles */}
      <style jsx>{`
        .portfolio-logo img {
          height: 50px;
          width: auto;
        }
        .portfolio-text {
          font-size: 1.5rem;
          font-weight: bold;
          color: var(--text-color, #000);
          transition: color 0.3s ease, transform 0.3s ease;
          cursor: pointer;
        }
        .portfolio-text:hover {
          color: #8b5cf6;
          transform: scale(1.05);
        }
        .site-header.scrolled {
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
          transition: all 0.3s ease;
        }

        /* Mobile Menu Styles */
        @media (max-width: 768px) {
          .header-nav {
            position: absolute;
            top: 70px;
            right: 20px;
            width: 220px;
            flex-direction: column;
            display: none;
            background: rgba(255, 255, 255, 0.2); /* transparent */
            backdrop-filter: blur(12px);           /* blur effect */
            border-radius: 16px;                   /* rounded corners */
            padding: 20px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
            transition: all 0.3s ease;
          }
          .header-nav.active {
            display: flex;
          }
          .nav-button {
            padding: 12px 0;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
