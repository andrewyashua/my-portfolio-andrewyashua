import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TornPaper from './TornPaper';
import { SquiggleUnderline, DoodleStar } from './Doodles';
import { useVisitor } from '../context/VisitorContext';

const Loader = ({ onFinish }) => {
  const { isReturning, displayName, setName } = useVisitor();
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState(() => (isReturning ? 'welcome' : 'counter')); // 'counter' | 'prompt' | 'stamp' | 'welcome'
  const [nameInput, setNameInput] = useState('');
  const [stampedName, setStampedName] = useState('');
  const finishedRef = useRef(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia
      ? Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches)
      : false;

  const completeLoader = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem('portfolio_loader_seen', 'true');
    } catch (e) {}
    onFinish();
  }, [onFinish]);

  // Counter animation on first visit
  useEffect(() => {
    if (step !== 'counter') return;
    const incrementDuration = prefersReducedMotion ? 10 : 25;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setStep('prompt');
          return 100;
        }
        const next = prev + Math.floor(Math.random() * 4) + 2;
        return next > 100 ? 100 : next;
      });
    }, incrementDuration);

    return () => clearInterval(interval);
  }, [step, prefersReducedMotion]);

  // Returning visitor short welcome flash (~700ms, skippable)
  useEffect(() => {
    if (step !== 'welcome') return;
    const holdMs = prefersReducedMotion ? 350 : 700;
    const timer = setTimeout(completeLoader, holdMs);
    const handleKey = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        completeLoader();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [step, prefersReducedMotion, completeLoader]);

  // Stamp hold (~900ms, skippable via click/tap/Enter)
  useEffect(() => {
    if (step !== 'stamp') return;
    const holdMs = prefersReducedMotion ? 350 : 900;
    const timer = setTimeout(completeLoader, holdMs);
    const handleKey = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        completeLoader();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [step, prefersReducedMotion, completeLoader]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = setName(nameInput);
    if (cleaned) {
      setStampedName(cleaned);
      setStep('stamp');
    } else {
      completeLoader();
    }
  };

  const handleSkip = () => {
    setName('');
    completeLoader();
  };

  const canSkipStep = step === 'stamp' || step === 'welcome';

  return (
    <motion.aside
      className="comic-loader-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome comic cover loader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } }}
      onClick={canSkipStep ? completeLoader : undefined}
    >
      <div className="comic-loader-cover">
        {/* Comic Speed Line Rays */}
        <div className="comic-loader-rays" aria-hidden="true" />
        <div className="comic-loader-halftone" aria-hidden="true" />

        {/* Comic Cover Header Strip */}
        <div className="comic-cover-top-strip">
          <span className="cap">ISSUE #01 / NOV 2026</span>
          <span className="cap" style={{ background: '#f2ebe0' }}>PRICE: FREE</span>
        </div>

        {/* Master Comic Brand Title */}
        <h1 className="comic-cover-title font-comic">ANDREW YASHUA</h1>
        <p className="comic-cover-tagline font-mono">
          THE SOLO FOUNDER WHO SHIPS FROM ABUJA
        </p>

        {/* Center Stage */}
        <div className="comic-cover-center">
          <AnimatePresence mode="wait">
            {step === 'welcome' ? (
              <motion.div
                key="welcome"
                className="comic-cover-welcome-flash"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              >
                <div className="burst comic-cover-welcome-burst boiling-line" aria-hidden="true">
                  <div className="burst-in" style={{ fontSize: '20px' }}>BACK!</div>
                </div>
                <div className="comic-rubber-stamp is-visible">
                  WELCOME BACK, <span className="visitor-name-upper">{displayName}</span>
                </div>
                <p className="comic-cover-skip-hint font-mono">TAP OR PRESS ENTER TO SKIP</p>
              </motion.div>
            ) : step === 'stamp' ? (
              <motion.div
                key="stamp"
                className="comic-cover-stamp-stage"
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
              >
                <div className="burst comic-cover-pow-burst" aria-hidden="true">
                  <div className="burst-in" style={{ fontSize: '26px' }}>POW!</div>
                </div>
                <motion.div
                  className="comic-rubber-stamp"
                  initial={
                    prefersReducedMotion
                      ? { scale: 1, rotate: -8, opacity: 1 }
                      : { scale: 1.6, rotate: -14, opacity: 0 }
                  }
                  animate={{ scale: 1, rotate: -8, opacity: 1 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 22, mass: 0.8 }
                  }
                >
                  GUEST STAR: <span className="visitor-name-upper">{stampedName}</span>
                </motion.div>
                <p className="comic-cover-skip-hint font-mono">TAP OR PRESS ENTER TO CONTINUE</p>
              </motion.div>
            ) : step === 'counter' ? (
              <motion.div
                key="counter"
                className="comic-cover-counter-wrap"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
              >
                <div className="burst pulse comic-cover-burst" aria-hidden="true">
                  <div className="burst-in">{progress}%</div>
                </div>
                <div className="comic-cover-progress-track">
                  <div
                    className="comic-cover-progress-bar"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="cap" style={{ marginTop: '16px' }}>
                  {progress < 50 ? 'DRAWING FRAMES...' : progress < 90 ? 'PRINTING INK...' : 'READY TO READ!'}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="prompt"
                className="comic-cover-prompt-wrap"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="bubble comic-cover-bubble boiling-line">
                  <span>who goes there?</span>
                  <div className="tail" style={{ bottom: '-14px', left: '60px' }} />
                </div>

                <TornPaper
                  seed="loader-prompt-card"
                  sides={['top', 'right', 'bottom', 'left']}
                  amplitude={7}
                  tape={true}
                  tapeCorner="top-left"
                  className="comic-cover-prompt-torn"
                >
                  <div className="burst comic-cover-prompt-burst boiling-line" aria-hidden="true">
                    <div className="burst-in" style={{ fontSize: '15px' }}>ENTER!</div>
                  </div>

                  <div className="comic-cover-prompt-box">
                    <div className="comic-cover-prompt-eyebrow">
                      <span className="cap">READER CHECK-IN</span>
                      <DoodleStar color="var(--amber)" size={24} />
                    </div>
                    <h2 className="comic-cover-prompt-title font-comic">WHAT SHOULD I CALL YOU?</h2>
                    <SquiggleUnderline color="var(--amber)" className="comic-cover-prompt-squiggle" />
                    <p className="comic-cover-prompt-sub font-mono">
                      Enter your moniker for personalized dialogue chips, or dive right into the issue.
                    </p>

                    <form onSubmit={handleSubmit} className="comic-cover-form">
                      <label htmlFor="loader-name-input" className="sr-only">
                        Your name
                      </label>
                      <input
                        id="loader-name-input"
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="e.g. Peter Parker"
                        autoFocus
                        maxLength={20}
                        autoComplete="given-name"
                        className="comic-cover-input font-mono"
                      />
                      <p className="comic-name-privacy-note font-mono">
                        Your name stays in your browser.
                      </p>
                      <button type="submit" className="btn comic-cover-submit-btn">
                        OPEN ISSUE →
                      </button>
                    </form>

                    <button
                      type="button"
                      onClick={handleSkip}
                      className="comic-cover-skip-btn font-mono"
                    >
                      Skip
                    </button>
                  </div>
                </TornPaper>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Cover Bottom Footer */}
        <div className="comic-cover-footer font-mono">
          <button
            type="button"
            onClick={handleSkip}
            className="comic-cover-quick-skip"
          >
            SKIP INTRO [ESC] →
          </button>
        </div>
      </div>
    </motion.aside>
  );
};

export default Loader;
