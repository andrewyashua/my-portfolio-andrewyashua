import React, { useState, useEffect } from 'react';
import { FaDownload } from 'react-icons/fa';
import SpotifyWidget from './SpotifyWidget';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 120) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className={`mini-navbar ${isScrolled ? 'is-sticky' : 'is-top'}`}>
      <div className="mini-navbar-inner">
        {/* Brand / Logo */}
        <a href="#top" className="navbar-brand font-display" onClick={closeMenu}>
          ANDREW YASHUA <span className="brand-dot" />
        </a>

        {/* Desktop Quick Spotify snippet */}
        <div className="navbar-spotify-wrapper">
          <SpotifyWidget variant="compact" />
        </div>

        {/* Desktop Navigation Links */}
        <nav className="navbar-links font-mono" aria-label="Main Navigation">
          <a href="#work" className="nav-link">
            <span className="nav-index">01.</span> WORK
          </a>
          <a href="#about" className="nav-link">
            <span className="nav-index">02.</span> ABOUT
          </a>
          <a href="#journal" className="nav-link">
            <span className="nav-index">03.</span> JOURNAL
          </a>
          <a href="#contact" className="nav-link">
            <span className="nav-index">04.</span> CONTACT
          </a>
        </nav>

        {/* Action Button */}
        <div className="navbar-actions">
          <a
            href="/my-resume.pdf"
            download="andrew-yashua-resume.pdf"
            className="btn-resume font-mono"
            title="Download Resume (PDF)"
          >
            <FaDownload className="btn-icon" /> RESUME
          </a>

          {/* Mobile hamburger button */}
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span className={`bar ${mobileMenuOpen ? 'bar-1-open' : ''}`} />
            <span className={`bar ${mobileMenuOpen ? 'bar-2-open' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="mobile-drawer" role="dialog" aria-modal="true">
          <div className="mobile-drawer-links font-mono">
            <a href="#work" onClick={closeMenu} className="mobile-nav-link">
              <span>01.</span> WORK
            </a>
            <a href="#about" onClick={closeMenu} className="mobile-nav-link">
              <span>02.</span> ABOUT
            </a>
            <a href="#journal" onClick={closeMenu} className="mobile-nav-link">
              <span>03.</span> JOURNAL
            </a>
            <a href="#contact" onClick={closeMenu} className="mobile-nav-link">
              <span>04.</span> CONTACT
            </a>
            <a
              href="/my-resume.pdf"
              download="andrew-yashua-resume.pdf"
              onClick={closeMenu}
              className="mobile-nav-link resume-link"
            >
              DOWNLOAD RESUME [PDF] &rarr;
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
