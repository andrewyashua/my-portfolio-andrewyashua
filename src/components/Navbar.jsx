import React, { useState, useEffect, useRef } from 'react';
import TornPaper from './TornPaper';
import { useVisitor } from '../context/VisitorContext';

const PressPassBadge = ({ onNotYou, displayName, idSuffix = 'desktop' }) => (
  <TornPaper
    seed={`press-pass-${idSuffix}`}
    sides={['top', 'bottom']}
    amplitude={3}
    step={16}
    className={`comic-press-pass-torn comic-press-pass-${idSuffix}`}
  >
    <div className="comic-press-pass-inner font-mono">
      <span className="comic-press-pass-label">
        GUEST: <strong className="visitor-name-upper">{displayName}</strong>
      </span>
      <button
        type="button"
        className="comic-press-pass-reset"
        onClick={onNotYou}
        aria-label={`Not ${displayName}? Change visitor name`}
      >
        not you?
      </button>
    </div>
  </TornPaper>
);

const Navbar = () => {
  const { displayName, intent, hiringPulse, clearVisitor, openPrompt } = useVisitor();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const drawerRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const closeMenu = () => setMobileMenuOpen(false);

  // ESC key to close mobile menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        if (toggleBtnRef.current) toggleBtnRef.current.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Trap focus inside modal drawer
  useEffect(() => {
    if (!mobileMenuOpen || !drawerRef.current) return;

    const focusableEls = drawerRef.current.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusableEls.length > 0) {
      focusableEls[0].focus();
    }

    const handleTab = (e) => {
      if (e.key !== 'Tab') return;
      const first = focusableEls[0];
      const last = focusableEls[focusableEls.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const drawer = drawerRef.current;
    drawer.addEventListener('keydown', handleTab);
    return () => drawer.removeEventListener('keydown', handleTab);
  }, [mobileMenuOpen]);

  return (
    <header className="comic-site-header">
      <div className="comic-header-brand-wrap">
        <a href="#top" className="comic-header-logo font-comic" onClick={closeMenu}>
          ANDREW YASHUA
        </a>
        <span className="cap comic-issue-tag boiling-line">★ Issue #01 / Nov 2026</span>
      </div>

      {/* Desktop Navigation (>= 900px) */}
      <div className="comic-header-right-col">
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
            className={`nav comic-nav-resume ${intent === 'hiring' ? 'is-hiring-highlight' : ''} ${hiringPulse ? 'is-pulsing' : ''}`}
            href="/my-resume.pdf"
            download="andrew-yashua-resume.pdf"
            title="Download Resume (PDF)"
          >
            <span style={{ color: 'var(--accent)' }}>04</span>
            <span>Resume</span>
            <span className="comic-nav-pdf-pill">PDF</span>
          </a>
        </nav>
        <div className="comic-press-pass-desktop-row">
          {intent === 'hiring' && (
            <a
              href="/my-resume.pdf"
              download="andrew-yashua-resume.pdf"
              className="cap comic-resume-grab-chip"
            >
              grab it here
            </a>
          )}
          <PressPassBadge
            displayName={displayName}
            idSuffix="desktop"
            onNotYou={(e) => {
              clearVisitor();
              openPrompt(e.currentTarget);
            }}
          />
        </div>
      </div>

      {/* Comic-style MENU button for small screens (< 900px) */}
      <button
        ref={toggleBtnRef}
        type="button"
        className="comic-mobile-toggle"
        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={mobileMenuOpen}
        aria-controls="comic-mobile-nav-dialog"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        <span className="comic-menu-btn-inner">
          {mobileMenuOpen ? 'CLOSE ✕' : 'MENU ☰'}
        </span>
      </button>

      {/* Mobile pinned Press Pass + "grab it here" row inside sticky header (< 900px) */}
      <div className="comic-mobile-pinned-pass">
        {intent === 'hiring' && (
          <a
            href="/my-resume.pdf"
            download="andrew-yashua-resume.pdf"
            className="cap comic-resume-grab-chip"
          >
            grab it here
          </a>
        )}
        <PressPassBadge
          displayName={displayName}
          idSuffix="mobile-pinned"
          onNotYou={(e) => {
            clearVisitor();
            openPrompt(e.currentTarget);
          }}
        />
      </div>

      {/* Full-screen torn-paper mobile menu modal */}
      {mobileMenuOpen && (
        <div
          id="comic-mobile-nav-dialog"
          ref={drawerRef}
          className="comic-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation directory"
        >
          <div className="comic-drawer-backdrop" onClick={closeMenu} aria-hidden="true" />
          <div className="comic-drawer-card-wrap">
            <TornPaper
              seed="drawer-torn-menu"
              sides={['top', 'right', 'bottom', 'left']}
              amplitude={7}
              step={20}
              tape={true}
              tapeCorner="top-right"
              className="comic-drawer-torn-panel"
            >
              <div className="comic-drawer-card">
                <div className="comic-drawer-header">
                  <span className="cap">ISSUE #01 DIRECTORY</span>
                  <button
                    type="button"
                    className="comic-drawer-close-btn font-comic"
                    onClick={closeMenu}
                    aria-label="Close menu"
                  >
                    ✕
                  </button>
                </div>

                <div className="comic-drawer-links">
                  <a className="nav comic-drawer-link" href="#work" onClick={closeMenu}>
                    <span style={{ color: 'var(--accent)' }}>01</span>
                    <span>Work</span>
                  </a>
                  <a className="nav comic-drawer-link" href="#about" onClick={closeMenu}>
                    <span style={{ color: 'var(--accent)' }}>02</span>
                    <span>About</span>
                  </a>
                  <a className="nav comic-drawer-link" href="#journal" onClick={closeMenu}>
                    <span style={{ color: 'var(--accent)' }}>03</span>
                    <span>Journal</span>
                  </a>
                  <a className="nav comic-drawer-link" href="#footer" onClick={closeMenu}>
                    <span style={{ color: 'var(--accent)' }}>04</span>
                    <span>Contact</span>
                  </a>
                  <a
                    className="nav comic-drawer-link comic-drawer-resume"
                    href="/my-resume.pdf"
                    download="andrew-yashua-resume.pdf"
                    onClick={closeMenu}
                  >
                    <span>Download Resume [PDF]</span>
                  </a>
                </div>

                <div className="comic-drawer-press-pass">
                  <PressPassBadge
                    displayName={displayName}
                    idSuffix="mobile"
                    onNotYou={() => {
                      clearVisitor();
                      closeMenu();
                      openPrompt(toggleBtnRef.current);
                    }}
                  />
                </div>
              </div>
            </TornPaper>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
