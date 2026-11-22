import React from 'react';
import SpotifyWidget from './SpotifyWidget';

const Footer = () => {
  return (
    <footer id="footer" className="comic-footer" data-theme="footer" aria-label="Site footer">
      <div className="comic-footer-container">
        {/* Massive Bangers "TO BE CONTINUED..." Header with Red Hard Shadow */}
        <h2 className="comic-footer-tbc-title font-comic">
          <span className="comic-tbc-line">TO BE</span>
          <span className="comic-tbc-line">CONTINUED...</span>
        </h2>

        {/* 3 Main Social Comic Buttons */}
        <div className="comic-footer-social-row">
          <a
            className="btn comic-footer-social-btn instagram"
            href="https://www.instagram.com/andr_vrse/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
          <a
            className="btn comic-footer-social-btn twitter"
            href="https://x.com/andr_vrse"
            target="_blank"
            rel="noopener noreferrer"
          >
            X
          </a>
          <a
            className="btn comic-footer-social-btn substack"
            href="https://substack.com/@notjustandy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Substack
          </a>
        </div>

        {/* Live Spotify Now Playing Telemetry Bar */}
        <div className="comic-footer-spotify-wrap">
          <SpotifyWidget variant="comic-bar" />
        </div>

        {/* Secondary Nav & Directory Links */}
        <div className="comic-footer-nav-row font-mono">
          <a href="#top" className="comic-footer-link">00 // TOP ↑</a>
          <a href="#work" className="comic-footer-link">01 // WORK</a>
          <a href="#about" className="comic-footer-link">02 // ABOUT</a>
          <a href="#journal" className="comic-footer-link">03 // JOURNAL</a>
          <a href="#contact" className="comic-footer-link">04 // SAY HI</a>
          <a
            href="/my-resume.pdf"
            download="andrew-yashua-resume.pdf"
            className="comic-footer-link"
          >
            RESUME [PDF]
          </a>
        </div>

        {/* Copyright Line */}
        <p className="comic-footer-copy font-mono">
          © {new Date().getFullYear()} ANDREW YASHUA / ABUJA, NG — ALL RIGHTS RESERVED
        </p>

        {/* Speech Bubble: "see you next issue!" */}
        <div className="bubble comic-footer-bubble">
          see you next issue!
          <div className="tail comic-footer-tail" />
        </div>

        {/* Real Cutout Sticker (replacing ref-portrait-car-sticker) */}
        <picture>
          <source srcSet="/images/cutouts/cutout-02.webp" type="image/webp" />
          <img
            src="/images/cutouts/cutout-02.png"
            alt="Andy standing pose cutout sticker"
            className="die-cut-sticker comic-footer-sticker"
          />
        </picture>
      </div>
    </footer>
  );
};

export default Footer;
