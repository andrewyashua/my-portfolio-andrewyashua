import React, { useEffect, useRef, useState } from 'react';
import TornPaper from './TornPaper';
import { SquiggleUnderline } from './Doodles';
import { useVisitor } from '../context/VisitorContext';
import {
  cleanName,
  storage,
  STORAGE_KEYS,
  getAndyController,
  pickWelcomeAct,
  CUE_PRIORITY,
  NAME_EASTER_EGGS,
  LANE_RESPONSES,
  TIMINGS,
} from '../andy';

/**
 * Phase 2: "CHOOSE YOUR PATH" comic dialog shown once per browser session.
 */
const ChoosePathModal = () => {
  const {
    isPathOpen,
    closePath,
    hasName,
    name: visitorName,
    displayName,
    setIntent,
    setHiringPulse,
    setJustLookingTip,
    triggerSayHi,
  } = useVisitor();

  const [closing, setClosing] = useState(false);

  const dialogRef = useRef(null);
  const firstBtnRef = useRef(null);
  const intentTimerRef = useRef(0);
  const closeTimerRef = useRef(0);

  useEffect(() => {
    if (isPathOpen) setClosing(false);
  }, [isPathOpen]);

  // Attach Andy to the lane card while open
  useEffect(() => {
    const eng = getAndyController();
    if (!eng) return undefined;

    if (isPathOpen && dialogRef.current) {
      eng.setLaneCardEl(dialogRef.current);
      const cleaned = hasName ? cleanName(visitorName) : { empty: true, name: '' };
      const effectiveName = !cleaned.empty ? cleaned.name : '';
      window.setTimeout(() => {
        const cur = getAndyController();
        if (!cur) return;
        cur.cue('lane-greet', { priority: CUE_PRIORITY.SCENE, act: 'waveHello', dur: 2000, replaceSame: true });
        cur.say(effectiveName ? `PICK A LANE, ${effectiveName}!` : 'PICK A LANE!', {
          priority: CUE_PRIORITY.SCENE,
          ms: 3200,
          bypassBudget: true,
          replace: true,
        });
      }, 150);
    } else {
      eng.setLaneCardEl(null);
    }

    return () => {
      const cur = getAndyController();
      if (cur) {
        cur.setLaneInputState({ focused: false, caretPt: null, pointTarget: null });
        cur.setLaneCardEl(null);
      }
      clearTimeout(intentTimerRef.current);
      clearTimeout(closeTimerRef.current);
    };
  }, [isPathOpen, hasName, visitorName]);

  // Focus & keyboard trap (ESC closes immediately)
  useEffect(() => {
    if (!isPathOpen) return;
    const t = setTimeout(() => {
      if (firstBtnRef.current) firstBtnRef.current.focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        clearTimeout(closeTimerRef.current);
        const eng = getAndyController();
        if (eng) eng.setLaneCardEl(null);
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

  const handleBtnEnter = (el) => {
    clearTimeout(intentTimerRef.current);
    intentTimerRef.current = window.setTimeout(() => {
      const eng = getAndyController();
      if (eng) eng.setLaneInputState({ focused: false, caretPt: null, pointTarget: el });
    }, TIMINGS.laneHoverIntentMs);
  };

  const handleBtnLeave = () => {
    clearTimeout(intentTimerRef.current);
    const eng = getAndyController();
    if (eng) eng.setLaneInputState({ focused: false, caretPt: null, pointTarget: null });
  };

  const finishWithLane = (laneKey, afterClose) => {
    if (closing) return;
    setClosing(true);
    const effectiveName = hasName ? visitorName : '';
    if (effectiveName) storage.set(STORAGE_KEYS.NAME, effectiveName);
    if (laneKey !== 'skip') storage.set(STORAGE_KEYS.LANE, laneKey);
    storage.set(STORAGE_KEYS.VISITED, '1');
    storage.setSession(STORAGE_KEYS.GREETED, '1');

    const eng = getAndyController();
    const resp = LANE_RESPONSES[laneKey] || LANE_RESPONSES.skip;
    if (eng) {
      if (laneKey === 'hiring') {
        eng.cue('lane-hiring', {
          priority: CUE_PRIORITY.SCENE,
          act: 'handshakeOffer',
          dur: 1200,
          replaceSame: true,
          onEnd: () => eng.cue('lane-power', { priority: CUE_PRIORITY.SCENE, act: 'powerPose', dur: 1400 }),
        });
      } else if (laneKey === 'collaborate') {
        eng.cue('lane-collab', { priority: CUE_PRIORITY.SCENE, act: 'fistBump', dur: 1200, replaceSame: true });
      } else if (laneKey === 'looking') {
        eng.cue('lane-looking', { priority: CUE_PRIORITY.SCENE, act: 'swingLegs', dur: 1200, replaceSame: true });
      } else {
        eng.cue('lane-skip', { priority: CUE_PRIORITY.SCENE, act: 'shrug', dur: 1000, replaceSame: true });
      }
      eng.say(resp.bubble, { priority: CUE_PRIORITY.SCENE, ms: 2000, bypassBudget: true, replace: true });
    }

    closeTimerRef.current = window.setTimeout(() => {
      const cur = getAndyController();
      if (cur) cur.setLaneCardEl(null);
      closePath();
      if (typeof afterClose === 'function') afterClose(effectiveName);

      // Post-close hero landing welcome + optional lane follow-up
      window.setTimeout(() => {
        const heroEng = getAndyController();
        if (!heroEng) return;
        const nameNow = effectiveName || storage.get(STORAGE_KEYS.NAME) || '';
        const egg = nameNow ? NAME_EASTER_EGGS[nameNow.toLowerCase()] : '';
        if (egg) {
          heroEng.cue('welcome-egg', { priority: CUE_PRIORITY.SCENE, act: 'laugh', dur: 1800, replaceSame: true });
          heroEng.say(egg, { priority: CUE_PRIORITY.SCENE, ms: 3400, bypassBudget: true, replace: true });
        } else if (nameNow) {
          heroEng.cue('welcome-name', { priority: CUE_PRIORITY.SCENE, act: pickWelcomeAct(), dur: 1800, replaceSame: true });
          heroEng.say(`Welcome, ${nameNow}!`, { priority: CUE_PRIORITY.SCENE, ms: 3500, bypassBudget: true, replace: true });
          heroEng.playWelcomeTada();
        } else {
          heroEng.cue('welcome-stranger', { priority: CUE_PRIORITY.SCENE, act: 'waveHello', dur: 1800, replaceSame: true });
          heroEng.say('Welcome, stranger!', { priority: CUE_PRIORITY.SCENE, ms: 3200, bypassBudget: true, replace: true });
        }

        if ((laneKey === 'hiring' || laneKey === 'collaborate') && resp.followUp) {
          window.setTimeout(() => {
            const fEng = getAndyController();
            if (!fEng) return;
            const targetKey = laneKey === 'hiring' ? 'hiring' : 'collab';
            const targetEl = document.querySelector(`[data-andy-target="${targetKey}"]`);
            if (targetEl) {
              const tr = targetEl.getBoundingClientRect();
              fEng.cue('lane-followup', {
                priority: CUE_PRIORITY.SCENE,
                act: 'pointAt',
                targetX: tr.left + tr.width / 2,
                targetY: tr.top + tr.height / 2,
                dur: 2000,
                replaceSame: true,
              });
            }
            fEng.say(resp.followUp, { priority: CUE_PRIORITY.SCENE, ms: 3000, bypassBudget: true, replace: true });
          }, 1200);
        }
      }, 700);
    }, 800);
  };

  const handleHiring = () => {
    setIntent('hiring');
    setHiringPulse(true);
    finishWithLane('hiring');
  };

  const handleCollaborate = () => {
    setIntent('collaborate');
    finishWithLane('collaborate', (savedName) => {
      const n = savedName || displayName;
      triggerSayHi(`Hi Andy, it's ${n}. I'd like to collaborate on `);
    });
  };

  const handleLooking = () => {
    setIntent('looking');
    setJustLookingTip(true);
    finishWithLane('looking');
  };

  const handleSkip = () => {
    finishWithLane('skip');
  };

  return (
    <div
      className="comic-visitor-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="choose-path-heading"
      data-andy-lane-card="true"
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
                onMouseEnter={(e) => handleBtnEnter(e.currentTarget)}
                onFocus={(e) => handleBtnEnter(e.currentTarget)}
                onMouseLeave={handleBtnLeave}
                onBlur={handleBtnLeave}
              >
                I&apos;M HIRING
              </button>
              <button
                type="button"
                className="btn comic-path-btn comic-path-btn-collab"
                onClick={handleCollaborate}
                onMouseEnter={(e) => handleBtnEnter(e.currentTarget)}
                onFocus={(e) => handleBtnEnter(e.currentTarget)}
                onMouseLeave={handleBtnLeave}
                onBlur={handleBtnLeave}
              >
                LET&apos;S COLLABORATE
              </button>
              <button
                type="button"
                className="btn comic-path-btn comic-path-btn-looking"
                onClick={handleLooking}
                onMouseEnter={(e) => handleBtnEnter(e.currentTarget)}
                onFocus={(e) => handleBtnEnter(e.currentTarget)}
                onMouseLeave={handleBtnLeave}
                onBlur={handleBtnLeave}
              >
                JUST LOOKING
              </button>
            </div>

            <button
              type="button"
              onClick={handleSkip}
              onMouseEnter={(e) => handleBtnEnter(e.currentTarget)}
              onFocus={(e) => handleBtnEnter(e.currentTarget)}
              onMouseLeave={handleBtnLeave}
              onBlur={handleBtnLeave}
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
