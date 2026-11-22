import React from 'react';
import { FaGithub, FaTwitter, FaLinkedin, FaInstagram, FaBookOpen, FaEnvelope, FaArrowUp } from 'react-icons/fa';
import SpotifyWidget from './SpotifyWidget';
import Sticker from './Sticker';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer" data-theme="footer" aria-label="Site footer">
      <div className="container">
        {/* Comic "To Be Continued..." Banner */}
        <div className="footer-tbc-banner" style={{ position: 'relative' }}>
          <div className="footer-tbc-content">
            <h2 className="footer-tbc-title font-display">TO BE CONTINUED...</h2>
            <p className="footer-tbc-sub font-mono">ISSUE #01 &bull; NEXT MISSION IN PROGRESS &bull; SHIP NEVER STOPS</p>
          </div>
          <div className="footer-sticker-slot">
            <Sticker id="cutout-07" size="xs" rotation={-5} shadowColor="red" />
          </div>
        </div>

        {/* Footer Top Grid: Brand, Spotify, Socials */}
        <div className="footer-main-grid">
          {/* Brand & Manifesto */}
          <div className="footer-brand-col">
            <span className="footer-logo font-display">
              ANDREW YASHUA <span className="brand-dot" />
            </span>
            <p className="footer-tagline">
              Solo founder &amp; software developer based in Abuja, Nigeria. Building high-velocity, production-grade web systems.
            </p>
            <div className="footer-status-indicator font-mono">
              <span className="live-dot" />
              <span>TERMINAL STATUS: ONLINE &bull; READY TO SHIP</span>
            </div>
          </div>

          {/* Full Spotify Widget */}
          <div className="footer-spotify-col">
            <span className="footer-col-label font-mono">{'// AUDIO TELEMETRY'}</span>
            <SpotifyWidget variant="full" />
          </div>

          {/* Directory & Social Links */}
          <div className="footer-links-col font-mono">
            <span className="footer-col-label">{'// NAVIGATION'}</span>
            <div className="footer-nav-list">
              <a href="#work" className="footer-link">01. THE WORK</a>
              <a href="#about" className="footer-link">02. ABOUT &amp; CV</a>
              <a href="#journal" className="footer-link">03. JOURNAL (SUBSTACK)</a>
              <a href="#contact" className="footer-link">04. SAY HI</a>
              <a href="/my-resume.pdf" download="andrew-yashua-resume.pdf" className="footer-link text-accent">
                DOWNLOAD RESUME [PDF]
              </a>
            </div>
          </div>
        </div>

        {/* Footer Bottom Strip */}
        <div className="footer-bottom-strip font-mono">
          <div className="footer-copy">
            &copy; {new Date().getFullYear()} ANDREW YASHUA &mdash; ALL RIGHTS RESERVED. CRAFTED IN ABUJA, NIGERIA.
          </div>

          <div className="footer-social-row">
            <a
              href="mailto:andrewyashua@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon-link"
              aria-label="Email"
              title="andrewyashua@gmail.com"
            >
              <FaEnvelope />
            </a>
            <a
              href="https://github.com/andrewyashua"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon-link"
              aria-label="GitHub"
              title="GitHub Profile"
            >
              <FaGithub />
            </a>
            <a
              href="https://x.com/andr_vrse"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon-link"
              aria-label="Twitter / X"
              title="X Profile (@andr_vrse)"
            >
              <FaTwitter />
            </a>
            <a
              href="https://notjustandy.substack.com"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon-link"
              aria-label="Substack"
              title="Andrew's Journal on Substack (@notjustandy)"
            >
              <FaBookOpen />
            </a>
            <a
              href="https://www.linkedin.com/in/andrew-yashua-ab3434300"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon-link"
              aria-label="LinkedIn"
              title="LinkedIn Profile"
            >
              <FaLinkedin />
            </a>
            <a
              href="https://www.instagram.com/andr_vrse/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon-link"
              aria-label="Instagram"
              title="Instagram Profile (@andr_vrse)"
            >
              <FaInstagram />
            </a>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="footer-back-to-top font-mono"
            aria-label="Scroll back to top"
          >
            TOP <FaArrowUp className="icon-right" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
