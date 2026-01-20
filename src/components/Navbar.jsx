import React, { useState, useEffect } from 'react';
import { FaBars, FaTimes, FaDownload } from 'react-icons/fa'; // Import icons

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false); // New state for mobile menu
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // ... (Keep your existing Theme and Scroll useEffects here) ...
  useEffect(() => {
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) setIsScrolled(true);
      else setIsScrolled(false);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <header className={`site-header ${isScrolled ? 'scrolled' : ''}`}>
      <nav className="nav-container">
        <a href="#home" className="portfolio-title">MyPortfolio</a>

        {/* Hamburger Icon (Visible on Mobile) */}
        <div className="mobile-menu-icon" onClick={toggleMenu}>
          {isOpen ? <FaTimes /> : <FaBars />}
        </div>

        {/* Nav Links - Note the logic for 'active' class */}
        <div className={`header-nav ${isOpen ? 'active' : ''}`}>
          <a href="#home" className="nav-button" onClick={toggleMenu}>Home</a>
          <a href="#about" className="nav-button" onClick={toggleMenu}>About</a>
          <a href="#skills" className="nav-button" onClick={toggleMenu}>Skills</a>
          <a href="#projects" className="nav-button" onClick={toggleMenu}>Projects</a>
          <a href="#certificates" className="nav-button" onClick={toggleMenu}>Certificates</a>
          <a href="#contact" className="nav-button" onClick={toggleMenu}>Contact</a>
          
          {/* Resume Button */}
          <a href="/my-resume.pdf" download className="nav-button resume-btn">
            Resume <FaDownload size={12} style={{marginLeft: '5px'}}/>
          </a>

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
    </header>
  );
};

export default Navbar;