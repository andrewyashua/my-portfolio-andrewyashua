import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaArrowDown, FaPaperPlane } from 'react-icons/fa';
import Sticker from './Sticker';

const CYCLER_LINES = [
  'WRITES THE CODE',
  'DESIGNS THE THING',
  'SHIPS AT 2AM',
  'EDITS WIKIPEDIA',
];

const Hero = ({ visitorName }) => {
  const [cyclerIndex, setCyclerIndex] = useState(0);
  const [timeStr, setTimeStr] = useState('');

  // Abuja (Africa/Lagos) live ticking clock
  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Africa/Lagos',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        setTimeStr(formatter.format(now));
      } catch (e) {
        setTimeStr('12:00:00');
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Rotating line cycler
  useEffect(() => {
    const interval = setInterval(() => {
      setCyclerIndex((prev) => (prev + 1) % CYCLER_LINES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="top" className="hero-section" data-theme="amber">
      {/* Hero Stickers: 1 large, 2 small */}
      <div className="hero-sticker-slot hero-sticker-slot-tr mobile-hide-sticker" aria-hidden="true">
        <Sticker id="cutout-06" size="xs" rotation={6} shadowColor="purple" float={5} />
      </div>

      {/* Full-bleed fresco background with parallax */}
      <div className="hero-bg-layer" aria-hidden="true">
        <picture>
          <source srcSet="/images/hero-bg-hands.webp" type="image/webp" />
          <img
            src="/images/hero-bg-hands.jpg"
            alt=""
            className="hero-bg-img"
            loading="eager"
            fetchPriority="high"
          />
        </picture>
        <div className="hero-gradient-overlay" />
        <div className="hero-spark-glow" />
      </div>
      <div className="container hero-container">
        {/* Top telemetry status line */}
        <div className="hero-status-strip font-mono">
          <div className="hero-status-left">
            <span className="live-pulse-dot" />
            <span className="status-label">BASED IN ABUJA, NIGERIA [WAT]</span>
            <span className="status-clock">{timeStr || '12:00:00'}</span>
          </div>
          <div className="hero-status-right">
            <span className="status-badge-chip">SOLO FOUNDER &bull; FULL-STACK</span>
          </div>
        </div>

        <div className="hero-grid">
          {/* Main Hero Copy & Headlines */}
          <div className="hero-copy-col">
            {visitorName ? (
              <motion.div
                className="hero-greeting font-mono"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                GREETINGS, <span className="text-accent">{visitorName.toUpperCase()}</span>. WELCOME TO MY CORNER.
              </motion.div>
            ) : (
              <motion.div
                className="hero-greeting font-mono"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {'// ANDREW YASHUA — ARCHIVE & LAB'}
              </motion.div>
            )}

            {/* Masked Slide-up Headline */}
            <div className="headline-mask-container">
              <motion.h1
                className="hero-main-title font-display"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                I BUILD APPS PEOPLE <span className="accent-word">ACTUALLY</span> USE.
              </motion.h1>
            </div>

            {/* Dry witty subline */}
            <motion.p
              className="hero-dry-line"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              If it doesn't solve a real problem or eliminate hours of human frustration,
              I'm probably not writing the code. No fluff, no bloated corporate theater&mdash;just sharp, production-ready software.
            </motion.p>

            {/* Rotating cycler badge */}
            <div className="hero-cycler font-mono">
              <span className="cycler-prefix">ANDREW:</span>
              <div className="cycler-viewport">
                <span key={cyclerIndex} className="cycler-active-line">
                  {CYCLER_LINES[cyclerIndex]}
                </span>
              </div>
            </div>

            {/* CTAs */}
            <motion.div
              className="hero-cta-group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
            >
              <a href="#work" className="btn-solid font-mono">
                SEE THE WORK <FaArrowDown className="btn-icon-right" />
              </a>
              <a href="#contact" className="btn-wire font-mono">
                SAY HI <FaPaperPlane className="btn-icon-right" />
              </a>
              <div className="hero-sticker-badge mobile-hide-sticker">
                <Sticker id="cutout-07" size="xs" rotation={4} shadowColor="red" />
              </div>
            </motion.div>
          </div>

          {/* Photo cutout column */}
          <motion.div
            className="hero-photo-col"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Hero Large Cutout Sticker */}
            <div className="hero-large-sticker-wrapper">
              <Sticker
                id="cutout-01"
                size="md"
                rotation={-4}
                shadowColor="amber"
                priority
                float={4.5}
                alt="Andrew Yashua hero sticker"
              />
            </div>
            <div className="cutout-wrapper">
              <div className="cutout-frame">
                <picture>
                  <source srcSet="/images/portrait-cutout.webp" type="image/webp" />
                  <img
                    src="/images/portrait-cutout.png"
                    alt="Andrew Yashua — Solo Founder and Software Developer"
                    className="cutout-img"
                    loading="eager"
                  />
                </picture>
                <div className="cutout-crosshair top-left" />
                <div className="cutout-crosshair top-right" />
                <div className="cutout-crosshair bottom-left" />
                <div className="cutout-crosshair bottom-right" />
                <div className="cutout-badge font-mono">FIG. 01 // FOUNDER</div>
              </div>

              {/* Witty cutout caption */}
              <p className="cutout-caption font-mono">
                <span>[CAPTION]:</span> Powered by caffeine, Abuja grid resilience, and a habit of shipping at 2 AM.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
