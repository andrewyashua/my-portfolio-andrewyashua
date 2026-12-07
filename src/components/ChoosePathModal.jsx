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
    name: visitorName,
    displayName,
    setName,
    setIntent,
    setHiringPulse,
    setJustLookingTip,
    triggerSayHi,
  } = useVisitor();

  const [nameInput, setNameInput] = useState('');
  const [closing, setClosing] = useState(false);

  const dialogRef = useRef(null);
  const nameInputRef = useRef(null);
  const firstBtnRef = useRef(null);
  const mirrorRef = useRef(null);
  const pauseTimerRef = useRef(0);
  const intentTimerRef = useRef(0);
  const closeTimerRef = useRef(0);
  const longWarnedRef = useRef(false);
  const hadTextRef = useRef(false);

  // Sync initial stored name when modal opens
  useEffect(() => {
    if (!isPathOpen) return;
    const stored = storage.get(STORAGE_KEYS.NAME) || visitorName || '';
    setNameInput(stored);
    hadTextRef.current = Boolean(stored);
    longWarnedRef.current = false;
    setClosing(false);
  }, [isPathOpen, visitorName]);

  // Attach Andy to the lane card while open
  useEffect(() => {
    const eng = getAndyController();
    if (!eng) return undefined;

    if (isPathOpen && dialogRef.current) {
      eng.setLaneCardEl(dialogRef.current);
      const storedName = storage.get(STORAGE_KEYS.NAME) || visitorName;
      window.setTimeout(() => {
        const cur = getAndyController();
        if (!cur) return;
        cur.cue('lane-greet', { priority: CUE_PRIORITY.SCENE, act: 'waveHello', dur: 2000 });
        cur.say(storedName ? `Welcome back, ${storedName}!` : 'Hey, you made it!', {
          priority: CUE_PRIORITY.SCENE,
          ms: 2800,
          bypassBudget: true,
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
      clearTimeout(pauseTimerRef.current);
      clearTimeout(intentTimerRef.current);
      clearTimeout(closeTimerRef.current);
    };
  }, [isPathOpen, visitorName]);

  // Focus & keyboard trap (ESC closes immediately)
  useEffect(() => {
    if (!isPathOpen) return;
    const t = setTimeout(() => {
      if (nameInputRef.current) nameInputRef.current.focus();
      else if (firstBtnRef.current) firstBtnRef.current.focus();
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
          'input:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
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

  const measureCaret = (inputEl) => {
    if (!inputEl || !mirrorRef.current) return null;
    const cs = getComputedStyle(inputEl);
    const mirror = mirrorRef.current;
    mirror.style.font = cs.font;
    mirror.style.letterSpacing = cs.letterSpacing;
    const sel = inputEl.selectionStart ?? inputEl.value.length;
    mirror.textContent = inputEl.value.slice(0, sel);
    const r = inputEl.getBoundingClientRect();
    const mw = mirror.getBoundingClientRect().width;
    return {
      x: Math.min(r.right - 8, r.left + 12 + mw - inputEl.scrollLeft),
      y: r.top + r.height / 2,
    };
  };

  const updateCaret = () => {
    const eng = getAndyController();
    if (!eng || !nameInputRef.current) return;
    eng.setLaneInputState({
      focused: true,
      caretPt: measureCaret(nameInputRef.current),
      pointTarget: null,
    });
  };

  const handleNameChange = (e) => {
    const raw = e.target.value;
    const res = cleanName(raw);
    setNameInput(raw);
    updateCaret();

    const eng = getAndyController();
    if (!eng) return;

    clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = window.setTimeout(() => {
      const cur = getAndyController();
      if (cur) cur.setLaneInputState({ focused: false, caretPt: null, pointTarget: null });
    }, 2500);

    if (res.stripped) {
      eng.cue('name-strip', { priority: CUE_PRIORITY.SCENE, act: 'headScratch', dur: 1400, cooldown: 4000, replaceSame: true });
    }
    if ((res.truncated || Array.from(raw).length >= 24) && !longWarnedRef.current) {
      longWarnedRef.current = true;
      eng.say('whoa, long one!', { priority: CUE_PRIORITY.SCENE, ms: 2200, bypassBudget: true, replace: true });
    }
    if (hadTextRef.current && res.empty) {
      eng.cue('name-clear', { priority: CUE_PRIORITY.SCENE, act: 'shrug', dur: 1200, replaceSame: true });
    } else if (raw.endsWith(' ')) {
      eng.cue('name-word-nod', { priority: CUE_PRIORITY.GAZE, act: 'bow', dur: 650, restart: true, replaceSame: true });
    }
    hadTextRef.current = !res.empty;
  };

  const commitStoredName = () => {
    const res = cleanName(nameInput);
    if (!res.empty) {
      storage.set(STORAGE_KEYS.NAME, res.name);
      setName(res.name);
      return res.name;
    }
    return '';
  };

  const handleNameKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const saved = commitStoredName();
      const eng = getAndyController();
      if (eng) {
        eng.cue('name-enter', { priority: CUE_PRIORITY.SCENE, act: 'waveHello', dur: 1800, replaceSame: true });
        if (saved) {
          eng.say(`Nice to meet you, ${saved}! Now pick a lane.`, {
            priority: CUE_PRIORITY.SCENE,
            ms: 2800,
            bypassBudget: true,
            replace: true,
          });
        }
      }
      if (firstBtnRef.current) firstBtnRef.current.focus();
    }
  };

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
    const savedName = commitStoredName();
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
          onEnd: () => eng.cue('lane-power', { priority: CUE_PRIORITY.SCENE, act: 'powerPose', dur: 1400 }),
        });
      } else if (laneKey === 'collaborate') {
        eng.cue('lane-collab', { priority: CUE_PRIORITY.SCENE, act: 'fistBump', dur: 1200 });
      } else if (laneKey === 'looking') {
        eng.cue('lane-looking', { priority: CUE_PRIORITY.SCENE, act: 'swingLegs', dur: 1200 });
      } else {
        eng.cue('lane-skip', { priority: CUE_PRIORITY.SCENE, act: 'shrug', dur: 1000 });
      }
      eng.say(resp.bubble, { priority: CUE_PRIORITY.SCENE, ms: 2000, bypassBudget: true, replace: true });
    }

    closeTimerRef.current = window.setTimeout(() => {
      const cur = getAndyController();
      if (cur) cur.setLaneCardEl(null);
      closePath();
      if (typeof afterClose === 'function') afterClose(savedName);

      // Post-close hero landing welcome + optional lane follow-up
      window.setTimeout(() => {
        const heroEng = getAndyController();
        if (!heroEng) return;
        const effectiveName = savedName || storage.get(STORAGE_KEYS.NAME) || '';
        const egg = effectiveName ? NAME_EASTER_EGGS[effectiveName.toLowerCase()] : '';
        if (egg) {
          heroEng.cue('welcome-egg', { priority: CUE_PRIORITY.SCENE, act: 'laugh', dur: 1800, replaceSame: true });
          heroEng.say(egg, { priority: CUE_PRIORITY.SCENE, ms: 3400, bypassBudget: true, replace: true });
        } else if (effectiveName) {
          heroEng.cue('welcome-name', { priority: CUE_PRIORITY.SCENE, act: pickWelcomeAct(), dur: 1800, replaceSame: true });
          heroEng.say(`Welcome, ${effectiveName}!`, { priority: CUE_PRIORITY.SCENE, ms: 3500, bypassBudget: true, replace: true });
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
              });
            }
            fEng.say(resp.followUp, { priority: CUE_PRIORITY.SCENE, ms: 3000, bypassBudget: true });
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

  const previewClean = cleanName(nameInput);
  const liveHeadingName = !previewClean.empty ? previewClean.name : displayName;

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
            <div className="comic-path-name-wrap">
              <label htmlFor="andy-lane-name" className="comic-path-name-label font-mono">
                What should I call you?
              </label>
              <input
                ref={nameInputRef}
                id="andy-lane-name"
                type="text"
                className="comic-path-name-input font-mono"
                placeholder="Your name (optional)"
                maxLength={24}
                autoComplete="given-name"
                enterKeyHint="done"
                value={nameInput}
                onChange={handleNameChange}
                onFocus={updateCaret}
                onClick={updateCaret}
                onKeyUp={updateCaret}
                onSelect={updateCaret}
                onBlur={() => {
                  const eng = getAndyController();
                  if (!eng) return;
                  eng.setLaneInputState({ focused: false, caretPt: null, pointTarget: null });
                  if (!cleanName(nameInput).empty) {
                    eng.cue('name-blur-nod', { priority: CUE_PRIORITY.GAZE, act: 'bow', dur: 650 });
                  }
                }}
                onKeyDown={handleNameKeyDown}
              />
              <span ref={mirrorRef} className="andy-caret-mirror" aria-hidden="true" />
            </div>

            <span className="cap">CHOOSE YOUR PATH</span>
            <h2 id="choose-path-heading" className="comic-path-title font-comic">
              WHAT BRINGS YOU HERE, <span className="visitor-name-upper">{liveHeadingName}</span>?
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
