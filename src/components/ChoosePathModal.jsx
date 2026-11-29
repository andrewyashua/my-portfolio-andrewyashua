import React, { useEffect, useRef } from 'react';
import TornPaper from './TornPaper';
import { SquiggleUnderline } from './Doodles';
import { useVisitor } from '../context/VisitorContext';

/**
 * Phase 2: "CHOOSE YOUR PATH" comic dialog shown once per browser session
 * after the loader stamp (first visit) or welcome flash (returning).
 */
const ChoosePathModal = () => {
  const {
    isPathOpen,
    closePath,
    displayName,
    setIntent,
    setHiringPulse,
    setJustLookingTip,
    triggerSayHi,
  } = useVisitor();

  const dialogRef = useRef(null);
  const firstBtnRef = useRef(null);

  useEffect(() => {
    if (!isPathOpen) return;
    const t = setTimeout(() => {
      if (firstBtnRef.current) firstBtnRef.current.focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePath();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPathOpen, closePath]);

  if (!isPathOpen) return null;

  const handleHiring = () => {
    setIntent('hiring');
    setHiringPulse(true);
    closePath();
    const workEl = document.getElementById('work');
    if (workEl && typeof workEl.scrollIntoView === 'function') {
      workEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCollaborate = () => {
    setIntent('collaborate');
    closePath();
    triggerSayHi(`Hi Andy, it's ${displayName}. I'd like to collaborate on `);
  };

  const handleLooking = () => {
    setIntent('looking');
    setJustLookingTip(true);
    closePath();
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSkip = () => {
    closePath();
  };

  return (
    <div
      className="comic-visitor-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="choose-path-heading"
    >
      <div className="comic-visitor-modal-backdrop" onClick={handleSkip} aria-hidden="true" />
      <div ref={dialogRef} className="comic-path-modal-wrap">
        <div className="bubble comic-path-bubble boiling-line" aria-hidden="true">
          <span>pick a lane!</span>
          <div className="tail" style={{ bottom: '-14px', left: '68px' }} />
        </div>

        <TornPaper
          seed="choose-your-path-panel"
          sides={['top', 'right', 'bottom', 'left']}
          amplitude={7}
          tape={true}
          tapeCorner="both"
          className="comic-path-torn"
        >
          <div className="comic-path-box">
            <span className="cap">CHOOSE YOUR PATH</span>
            <h2 id="choose-path-heading" className="comic-path-title font-comic">
              WHAT BRINGS YOU HERE, <span className="visitor-name-upper">{displayName}</span>?
            </h2>
            <SquiggleUnderline color="var(--amber)" className="comic-cover-prompt-squiggle" />

            <div className="comic-path-actions">
              <button
                ref={firstBtnRef}
                type="button"
                className="btn comic-path-btn comic-path-btn-hiring"
                onClick={handleHiring}
              >
                I&apos;M HIRING
              </button>
              <button
                type="button"
                className="btn comic-path-btn comic-path-btn-collab"
                onClick={handleCollaborate}
              >
                LET&apos;S COLLABORATE
              </button>
              <button
                type="button"
                className="btn comic-path-btn comic-path-btn-looking"
                onClick={handleLooking}
              >
                JUST LOOKING
              </button>
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="comic-cover-skip-btn font-mono"
            >
              Skip
            </button>
          </div>
        </TornPaper>
      </div>
    </div>
  );
};

export default ChoosePathModal;
