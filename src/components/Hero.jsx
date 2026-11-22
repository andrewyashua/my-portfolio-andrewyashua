import React from 'react';
import TornPaper from './TornPaper';
import Sticker from './Sticker';
import { HandCircle } from './Doodles';

const Hero = ({ visitorName }) => {
  return (
    <section id="top" className="comic-hero-section" data-theme="hero">
      <div className="comic-hero-container">
        {/* Layer A: Torn Paper Background Layer (Clipped: speed-lines, halftone, paper fiber edge) */}
        <div className="comic-hero-backdrop-layer">
          <TornPaper
            seed="hero-panel-main"
            sides={['top', 'right', 'bottom', 'left']}
            amplitude={8}
            step={24}
            tape={true}
            tapeCorner="top-right"
            className="comic-hero-panel-wrapper"
          >
            <div className="comic-hero-panel">
              {/* Halftone Dot Overlay */}
              <div className="comic-hero-halftone" aria-hidden="true" />
            </div>
          </TornPaper>
        </div>

        {/* Layer B: Content & Stickers Layer (Unclipped: stickers may break out or bleed without being cut) */}
        <div className="comic-hero-content-layer">
          {/* "HI!" Starburst Shape */}
          <div className="burst pulse comic-hero-burst boiling-line" aria-hidden="true">
            <div className="burst-in">HI!</div>
          </div>

          {/* Human Fresco Hand Sticker: bleeds off left edge as in reference */}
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

          {/* Top Chips: kept at least 24px inside panel edges */}
          <div className="comic-hero-chips-wrap">
            <span className="cap comic-hero-chip-top">Issue #01 / Abuja, Nigeria</span>
            {visitorName && (
              <span className="cap comic-hero-chip-name">
                GREETINGS, {visitorName.toUpperCase()}!
              </span>
            )}
          </div>

          {/* Middle Story Chip */}
          <span className="cap comic-hero-chip-mid">
            Meanwhile... a human. a machine. one very long handshake.
          </span>

          {/* Bangers Big Comic Title: Upright, no italics */}
          <h1 className="comic-hero-title font-comic">
            <span className="hero-title-line">I build apps</span>
            <span className="hero-title-line">
              people <HandCircle color="var(--accent)">actually</HandCircle> use!
            </span>
          </h1>

          {/* Subline */}
          <p className="comic-hero-subline">
            Self-taught, solo, shipping from Abuja. Camply, RAMPANT, WikiScribe, Verifi.
          </p>

          {/* Comic Buttons */}
          <div className="comic-hero-btns">
            <a className="btn comic-hero-btn-work" href="#work">
              See the work
            </a>
            <a className="btn comic-hero-btn-sayhi" href="#footer">
              Say hi
            </a>
          </div>

          {/* Speech Bubble: sits above the cutout sticker, tail pointing toward it, >=24px inside edges */}
          <div className="bubble comic-hero-bubble boiling-line" aria-hidden="true">
            <span>hi there,</span>
            <div className="tail comic-hero-tail" />
          </div>

          {/* Large Founder Cutout Sticker (Cutout-04, 340px tall, width >= 150px)
              Unclipped: feet and shoes break out naturally at bottom-right */}
          <div className="comic-hero-large-sticker-wrap">
            <Sticker
              placement="hero-headline"
              priority={true}
              className="comic-hero-large-sticker"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
