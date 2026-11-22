import React, { useState } from 'react';
import SpotifyWidget from './SpotifyWidget';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="comic-site-header">
      <div className="comic-header-brand-wrap">
        <a href="#top" className="comic-header-logo font-comic" onClick={closeMenu}>
          ANDREW YASHUA
        </a>
        <span className="cap comic-issue-tag">Issue #01 / Nov 2026</span>
      </div>

      <nav className="comic-header-nav" aria-label="Main Navigation">
        <a className="nav" href="#work">
          <span style={{ color: 'var(--accent)' }}>01</span>
          <span>Work</span>
        </a>
        <a className="nav" href="#about">
          <span style={{ color: 'var(--accent)' }}>02</span>
          <span>About</span>
        </a>
        <a className="nav" href="#journal">
          <span style={{ color: 'var(--accent)' }}>03</span>
          <span>Journal</span>
        </a>
        <a
          className="nav"
          href="/my-resume.pdf"
          download="andrew-yashua-resume.pdf"
          title="Download Resume (PDF)"
        >
          <span>Resume</span>
        </a>
        <div className="comic-header-spotify">
          <SpotifyWidget variant="comic-chip" />
        </div>
      </nav>

      {/* Mobile Menu Toggle */}
      <button
        type="button"
        className="comic-mobile-toggle"
        aria-label="Toggle navigation menu"
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        <span className="cap" style={{ padding: '6px 12px', fontSize: '14px' }}>
          {mobileMenuOpen ? 'CLOSE ✕' : 'MENU ☰'}
        </span>
      </button>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="comic-mobile-drawer" role="dialog" aria-modal="true">
          <div className="comic-drawer-card">
            <span className="cap" style={{ alignSelf: 'flex-start' }}>ISSUE #01 DIRECTORY</span>
            <div className="comic-drawer-links">
              <a className="nav" href="#work" onClick={closeMenu}>
                <span style={{ color: 'var(--accent)' }}>01</span>
                <span>Work</span>
              </a>
              <a className="nav" href="#about" onClick={closeMenu}>
                <span style={{ color: 'var(--accent)' }}>02</span>
                <span>About</span>
              </a>
              <a className="nav" href="#journal" onClick={closeMenu}>
                <span style={{ color: 'var(--accent)' }}>03</span>
                <span>Journal</span>
              </a>
              <a className="nav" href="#footer" onClick={closeMenu}>
                <span style={{ color: 'var(--accent)' }}>04</span>
                <span>Contact</span>
              </a>
              <a
                className="nav"
                href="/my-resume.pdf"
                download="andrew-yashua-resume.pdf"
                onClick={closeMenu}
              >
                <span>Download Resume [PDF]</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
