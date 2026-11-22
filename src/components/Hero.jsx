import React from 'react';

const Hero = ({ visitorName }) => {
  return (
    <section id="top" className="comic-hero-section" data-theme="hero">
      <div className="comic-hero-container">
        <div className="comic-hero-panel">
          {/* Halftone Dot Overlay */}
          <div className="comic-hero-halftone" aria-hidden="true" />

          {/* "HI!" Starburst Shape */}
          <div className="burst pulse comic-hero-burst" aria-hidden="true">
            <div className="burst-in">HI!</div>
          </div>

          {/* Human Fresco Hand Sticker */}
          <img
            src="/images/hand-human.png"
            alt="A human hand from the fresco reaching out, cut out as a sticker"
            className="die-cut-sticker comic-hero-hand-human"
          />

          {/* Robot Hand Sticker */}
          <img
            src="/images/hand-robot.png"
            alt="A robot hand reaching toward the human hand, cut out as a sticker"
            className="die-cut-sticker comic-hero-hand-robot"
          />

          {/* Chips */}
          <div className="comic-hero-chips-wrap">
            <span className="cap comic-hero-chip-top">Issue #01 / Abuja, Nigeria</span>
            {visitorName && (
              <span className="cap comic-hero-chip-name">
                GREETINGS, {visitorName.toUpperCase()}!
              </span>
            )}
          </div>

          <span className="cap comic-hero-chip-mid">
            Meanwhile... a human. a machine. one very long handshake.
          </span>

          {/* Bangers Big Comic Title */}
          <h1 className="comic-hero-title font-comic">
            <span className="hero-title-line">I build apps</span>
            <span className="hero-title-line">
              people <span className="hero-title-highlight">actually</span> use!
            </span>
          </h1>

          {/* Subline */}
          <p className="comic-hero-subline">
            Self-taught, solo, shipping from Abuja. Camply, RAMPANT, WikiScribe, Verifi.
          </p>

          {/* Comic Buttons */}
          <div className="comic-hero-btns">
            <a
              className="btn comic-hero-btn-work"
              href="#work"
            >
              See the work
            </a>
            <a
              className="btn comic-hero-btn-sayhi"
              href="#footer"
            >
              Say hi
            </a>
          </div>

          {/* Speech Bubble */}
          <div className="bubble comic-hero-bubble">
            hi there,
            <div className="tail comic-hero-tail" />
          </div>
        </div>

        {/* Real Cutout Portrait Sticker (Single instance in hero) */}
        <img
          src="/images/portrait-cutout.png"
          alt="Andrew Yashua — Solo Founder and Software Developer"
          className="die-cut-sticker comic-hero-portrait"
        />
      </div>
    </section>
  );
};

export default Hero;
