import React, { useMemo } from 'react';
import TornPaper from './TornPaper';
import Sticker from './Sticker';
import { HandCircle } from './Doodles';
import { useVisitor } from '../context/VisitorContext';
import { andyPad } from '../andy';

function getTimeGreeting(displayName) {
  const now = new Date();
  const hour = now.getHours();
  let period = 'night';
  if (hour >= 5 && hour < 12) period = 'morning';
  else if (hour >= 12 && hour < 17) period = 'afternoon';
  else if (hour >= 17 && hour < 21) period = 'evening';

  let abujaTime = '00:00';
  try {
    abujaTime = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Lagos',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now);
  } catch (e) {}

  const lateNote = hour >= 0 && hour < 5 ? " You're up late too." : '';
  return { period, abujaTime, lateNote, displayName };
}

const Hero = () => {
  const {
    hasName,
    displayName,
    isReturning,
    liveTrack,
    previousTrackId,
    justLookingTip,
    triggerSayHi,
  } = useVisitor();

  const greeting = useMemo(() => getTimeGreeting(displayName), [displayName]);
  const showTrackDiff =
    isReturning &&
    liveTrack &&
    liveTrack.trackName &&
    previousTrackId &&
    liveTrack.trackId !== previousTrackId;
  const isLongName = hasName && displayName.length > 10;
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
            surfaceContent={
              <div className="comic-hero-panel">
                {/* Halftone Dot Overlay */}
                <div className="comic-hero-halftone" aria-hidden="true" />
              </div>
            }
          />
        </div>

        {/* Layer B: Content & Stickers Layer (Unclipped: stickers may break out or bleed without being cut) */}
        <div className="comic-hero-content-layer">
          {/* "HI!" Starburst Shape: subtle, tasteful comic zap between reaching fingers */}
          <div className="burst comic-hero-burst" aria-hidden="true">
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
            <span className="cap comic-hero-chip-name" aria-live="polite">
              Good {greeting.period}, <span className="visitor-name-upper">{greeting.displayName}</span>. It's {greeting.abujaTime} in Abuja.{greeting.lateNote}
            </span>
            {showTrackDiff && (
              <span className="cap comic-hero-chip-track">
                Since your last visit I&apos;ve been playing {liveTrack.trackName}
              </span>
            )}
            {justLookingTip && (
              <span className="cap comic-hero-chip-joke">
                scroll slowly, the page has jokes
              </span>
            )}
          </div>

          {/* Middle Story Chip */}
          <span className="cap comic-hero-chip-mid">
            Meanwhile... a human. a machine. one very long handshake.
          </span>

          {/* Bangers Big Comic Title: Upright, no italics */}
          <h1 className="comic-hero-title font-comic" {...andyPad({ act: 'wave' })}>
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
          <div className="comic-hero-btns" {...andyPad()}>
            <a className="btn comic-hero-btn-work" href="#work" data-andy-cta="true">
              See the work
            </a>
            <a
              className="btn comic-hero-btn-sayhi"
              href="#contact"
              data-andy-cta="true"
              onClick={(e) => {
                e.preventDefault();
                triggerSayHi();
              }}
            >
              Say hi
            </a>
          </div>

          {/* Founder Character Group: cutout sticker + "hi there," speech bubble directly over his head */}
          <div className="comic-hero-character-group">
            <div
              className={`bubble comic-hero-bubble boiling-line ${isLongName ? 'bubble-long-name' : ''}`}
              aria-hidden="true"
            >
              <span>
                {hasName ? (
                  <>
                    HI THERE, <span className="visitor-name-upper">{displayName}</span>!
                  </>
                ) : (
                  'HI THERE!'
                )}
              </span>
              <div className="tail comic-hero-tail" />
            </div>
            <div className="comic-hero-large-sticker-wrap">
              <Sticker
                placement="hero-headline"
                priority={true}
                className="comic-hero-large-sticker"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
