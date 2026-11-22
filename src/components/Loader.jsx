import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Loader = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState('counter'); // 'counter' | 'prompt'
  const [nameInput, setNameInput] = useState('');
  const [activeClip, setActiveClip] = useState(0);

  // Background visual clips / snapshots
  const clips = [
    { title: 'CAMPLY // PROTOTYPE', tag: '01. MOBILE FIRST' },
    { title: 'WIKISCRIBE // AI CORE', tag: '02. KNOWLEDGE GRAPH' },
    { title: 'RAMPANT // APPAREL STORE', tag: '03. E-COMMERCE ENGINE' },
  ];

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

    const clipInterval = setInterval(() => {
      setActiveClip((prev) => (prev + 1) % 3);
    }, 900);

    return () => {
      clearInterval(interval);
      clearInterval(clipInterval);
    };
  }, []);

  const handleFinish = (name = '') => {
    try {
      if (name && name.trim()) {
        localStorage.setItem('visitor_name', name.trim());
      }
      sessionStorage.setItem('portfolio_loader_seen', 'true');
    } catch (e) {
      // Ignore storage errors if disabled
    }
    onFinish(name ? name.trim() : '');
  };

  const handleSkipPrompt = () => {
    handleFinish('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleFinish(nameInput);
  };

  return (
    <motion.aside
      className="loader-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome loader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }}
    >
      {/* Background Animated Atmosphere with fresco reveal */}
      <div className="loader-bg-media" aria-hidden="true">
        <img
          src="/images/hero-bg-hands.jpg"
          alt=""
          className="loader-reveal-bg"
        />
        {clips.map((clip, idx) => (
          <div
            key={clip.title}
            className={`loader-clip-item ${idx === activeClip ? 'active' : ''}`}
          >
            <div className="loader-clip-watermark">{clip.title}</div>
            <div className="loader-clip-tag">{clip.tag}</div>
            <div className="loader-clip-grid" />
          </div>
        ))}
        <div className="loader-dark-scrim" />
      </div>

      {/* Top Bar with Skip */}
      <div className="loader-topbar">
        <span className="loader-logo font-mono">{'ANDREW YASHUA // ARCHIVE 2026'}</span>
        <button
          type="button"
          onClick={() => handleFinish(nameInput || '')}
          className="btn-skip font-mono"
        >
          {'SKIP INTRO [ESC] \u2192'}
        </button>
      </div>

      {/* Center Stage: Counter or Name Prompt */}
      <div className="loader-center">
        <AnimatePresence mode="wait">
          {step === 'counter' ? (
            <motion.div
              key="counter"
              className="loader-counter-block"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="loader-counter-number">
                {String(progress).padStart(3, '0')}
                <span className="loader-counter-percent">%</span>
              </div>
              <div className="loader-progress-track">
                <div
                  className="loader-progress-bar"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="loader-status-text font-mono">
                {progress < 40 && 'INITIALIZING SYSTEM...'}
                {progress >= 40 && progress < 80 && 'LOADING PRODUCTION ASSETS...'}
                {progress >= 80 && 'READY.'}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="prompt"
              className="loader-prompt-block"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <span className="prompt-label font-mono">{'SECURITY CLEARANCE // PROTOCOL'}</span>
              <h2 className="prompt-title">WHAT SHOULD I CALL YOU?</h2>
              <p className="prompt-subtitle">
                First name or moniker. Or skip right to the work.
              </p>

              <form onSubmit={handleSubmit} className="prompt-form">
                <div className="prompt-input-wrapper">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g. Alex"
                    autoFocus
                    maxLength={30}
                    className="prompt-input"
                  />
                  <button type="submit" className="prompt-submit-btn">
                    ENTER &rarr;
                  </button>
                </div>
              </form>

              <div className="prompt-actions">
                <button
                  type="button"
                  onClick={handleSkipPrompt}
                  className="prompt-skip-btn font-mono"
                >
                  I prefer to remain anonymous &rarr;
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer info */}
      <div className="loader-footer font-mono">
        <span>{"ABUJA, NIGERIA // 09\u00B004'N 07\u00B029'E"}</span>
        <span>STATUS: BUILDING & SHIPPING</span>
      </div>
    </motion.aside>
  );
};

export default Loader;
