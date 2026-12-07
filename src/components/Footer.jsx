import React from 'react';
import SpotifyWidget from './SpotifyWidget';
import Sticker from './Sticker';
import { useVisitor } from '../context/VisitorContext';
import { andyPad, useAndy, CUE_PRIORITY } from '../andy';

const Footer = () => {
  const { hasName, displayName } = useVisitor();
  const { forget, say } = useAndy();
  const isLongName = hasName && displayName.length > 10;

  return (
    <footer id="footer" className="comic-footer" data-theme="footer" aria-label="Site footer" {...andyPad({ act: 'wave' })}>
      <div className="comic-footer-container">
        {/* Top Row: Title on Left, Character + Bubble on Right */}
        <div className="comic-footer-top-row">
          <h2 className="comic-footer-tbc-title font-comic">
            <span className="comic-tbc-line">TO BE</span>
            <span className="comic-tbc-line">CONTINUED...</span>
          </h2>

          <div className="comic-footer-character-col">
            {/* Speech bubble positioned completely outside sticker head */}
            <div className={`bubble comic-footer-bubble boiling-line ${isLongName ? 'bubble-long-name' : ''}`} aria-hidden="true">
              <span>
                {hasName ? (
                  <>
                    SEE YOU NEXT ISSUE, <span className="visitor-name-upper">{displayName}</span>!
                  </>
                ) : (
                  'see you next issue!'
                )}
              </span>
              <div className="tail comic-footer-tail" />
            </div>

            {/* Real Cutout Sticker: Cutout-01 (Rolls Royce car cutout, 360px tall) */}
            <div className="comic-footer-sticker-wrap">
              <Sticker
                placement="footer-main"
                className="comic-footer-sticker"
              />
            </div>
          </div>
        </div>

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
        <button
          type="button"
          className="andy-forget-btn font-mono"
          onClick={() => {
            forget();
            say("Okay, we've never met.", { priority: CUE_PRIORITY.SCENE, bypassBudget: true, replace: true });
          }}
        >
          Forget my name
        </button>
      </div>
    </footer>
  );
};

export default Footer;
