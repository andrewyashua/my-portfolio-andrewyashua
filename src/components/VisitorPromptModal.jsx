import React, { useState, useEffect, useRef } from 'react';
import TornPaper from './TornPaper';
import { SquiggleUnderline, DoodleStar } from './Doodles';
import { useVisitor } from '../context/VisitorContext';

/**
 * Comic modal dialog for changing or resetting the visitor name ("not you?").
 * Focus trapped, ESC closes and restores focus to the trigger badge.
 */
const VisitorPromptModal = () => {
  const { isPromptOpen, closePrompt, setName } = useVisitor();
  const [nameInput, setNameInput] = useState('');
  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isPromptOpen) return;
    setNameInput('');
    const t = setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePrompt();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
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
  }, [isPromptOpen, closePrompt]);

  if (!isPromptOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setName(nameInput);
    closePrompt();
  };

  const handleSkip = () => {
    setName('');
    closePrompt();
  };

  return (
    <div
      className="comic-visitor-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visitor-modal-heading"
    >
      <div className="comic-visitor-modal-backdrop" onClick={closePrompt} aria-hidden="true" />
      <div ref={dialogRef} className="comic-visitor-modal-card-wrap">
        <TornPaper
          seed="visitor-reprompt-modal"
          sides={['top', 'right', 'bottom', 'left']}
          amplitude={7}
          tape={true}
          tapeCorner="both"
          className="comic-cover-prompt-torn comic-visitor-modal-torn"
        >
          <button
            type="button"
            className="comic-drawer-close-btn font-comic comic-visitor-modal-close"
            onClick={closePrompt}
            aria-label="Close name prompt"
          >
            ✕
          </button>

          <div className="comic-cover-prompt-box">
            <div className="comic-cover-prompt-eyebrow">
              <span className="cap">PRESS PASS UPDATE</span>
              <DoodleStar color="var(--amber)" size={22} />
            </div>
            <h2 id="visitor-modal-heading" className="comic-cover-prompt-title font-comic">
              WHAT SHOULD I CALL YOU?
            </h2>
            <SquiggleUnderline color="var(--amber)" className="comic-cover-prompt-squiggle" />

            <form onSubmit={handleSubmit} className="comic-cover-form">
              <label htmlFor="visitor-reprompt-input" className="sr-only">
                Your name
              </label>
              <input
                ref={inputRef}
                id="visitor-reprompt-input"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Peter Parker"
                maxLength={20}
                autoComplete="given-name"
                className="comic-cover-input font-mono"
              />
              <p className="comic-name-privacy-note font-mono">
                Your name stays in your browser.
              </p>
              <button type="submit" className="btn comic-cover-submit-btn">
                UPDATE PASS →
              </button>
            </form>

            <button
              type="button"
              onClick={handleSkip}
              className="comic-cover-skip-btn font-mono"
            >
              Skip (use &quot;friend&quot;)
            </button>
          </div>
        </TornPaper>
      </div>
    </div>
  );
};

export default VisitorPromptModal;
