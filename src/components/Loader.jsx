import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TornPaper from './TornPaper';
import { SquiggleUnderline, DoodleStar } from './Doodles';

const Loader = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState('counter'); // 'counter' | 'prompt'
  const [nameInput, setNameInput] = useState('');

  useEffect(() => {
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')?.matches
      : false;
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
  }, []);

  const handleFinish = (name = '') => {
    try {
      if (name && name.trim()) {
        localStorage.setItem('visitor_name', name.trim());
      }
      sessionStorage.setItem('portfolio_loader_seen', 'true');
    } catch (e) {
      // Ignore storage errors
    }
    onFinish(name ? name.trim() : '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleFinish(nameInput);
  };

  return (
    <motion.aside
      className="comic-loader-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome comic cover loader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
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

        {/* Center Stage: Progress or Name Prompt */}
        <div className="comic-cover-center">
          <AnimatePresence mode="wait">
            {step === 'counter' ? (
              <motion.div
                key="counter"
                className="comic-cover-counter-wrap"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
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
                transition={{ duration: 0.35 }}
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
                  tapeCorner="both"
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
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="e.g. Peter Parker"
                        autoFocus
                        maxLength={30}
                        className="comic-cover-input font-mono"
                      />
                      <button type="submit" className="btn comic-cover-submit-btn">
                        OPEN ISSUE →
                      </button>
                    </form>

                    <button
                      type="button"
                      onClick={() => handleFinish('')}
                      className="comic-cover-skip-btn font-mono"
                    >
                      I PREFER TO REMAIN ANONYMOUS →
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
            onClick={() => handleFinish('')}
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
