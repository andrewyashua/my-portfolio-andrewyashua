import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createAndy } from './engine';
import { collectPads } from './usePads';
import { storage, STORAGE_KEYS } from './storage';
import { CUE_PRIORITY, NAME_EASTER_EGGS, FEATURES } from './config';
import { useVisitor } from '../context/VisitorContext';
import './andy.css';

// Lazy dev-only lab import (tree-shaken in production)
const AndyLab =
  process.env.NODE_ENV !== 'production' ? require('./lab').default : null;

// Lightweight module bridge for useAndy()
let activeEngine = null;
let forgetHandler = () => {};
let lastWelcomeAct = '';

export function getAndyController() {
  return activeEngine;
}

export function pickWelcomeAct() {
  const pool = ['bow', 'waveHello', 'thumbsUp'];
  if (Math.random() < 1 / 6) pool.push('backflip');
  const choices = pool.filter((a) => a !== lastWelcomeAct);
  const picked = choices[Math.floor(Math.random() * choices.length)] || 'waveHello';
  lastWelcomeAct = picked;
  return picked;
}

export function useAndy() {
  return {
    say: (text, opts) => activeEngine?.say(text, opts),
    cue: (id, opts) => activeEngine?.cue(id, opts),
    busy: (val) => activeEngine?.busy(val),
    lookAt: (x, y) => activeEngine?.lookAt(x, y),
    forget: () => forgetHandler(),
  };
}

function readStoredBool(key, fallback) {
  const val = storage.get(key);
  if (val === 'true') return true;
  if (val === 'false') return false;
  return fallback;
}

function hasBlockingOverlay() {
  if (typeof document === 'undefined') return false;
  const cover = document.querySelector('.comic-loader-overlay');
  if (cover && cover.getAttribute('data-andy-cover') !== 'ready') {
    return true;
  }
  const dialogs = document.querySelectorAll('.comic-mobile-drawer, .comic-visitor-modal-overlay');
  for (const el of dialogs) {
    if (!el.querySelector('[data-andy-lane-card]') && !el.hasAttribute('data-andy-lane-card')) {
      return true;
    }
  }
  return false;
}

function hasCoverOverlay() {
  if (typeof document === 'undefined') return false;
  return Boolean(document.querySelector('.comic-loader-overlay[data-andy-cover="ready"]'));
}

function getSearchParams() {
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

const Andy = () => {
  const { liveTrack, clearVisitor, isPathOpen } = useVisitor();
  const params = getSearchParams();
  const urlOff = params.get('andy') === 'off';
  const urlCalm = params.get('andy') === 'calm';
  const urlLab = process.env.NODE_ENV !== 'production' && params.get('andy') === 'lab';

  const [enabled, setEnabled] = useState(() => !urlOff && readStoredBool(STORAGE_KEYS.ENABLED, true));
  const [soundOn, setSoundOn] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(() => hasBlockingOverlay());
  const [coverOpen, setCoverOpen] = useState(() => hasCoverOverlay());
  const [mounted, setMounted] = useState(false);
  const [calmOverride, setCalmOverride] = useState(urlCalm);

  const stageRef = useRef(null);
  const shadowRef = useRef(null);
  const threadRef = useRef(null);
  const popRef = useRef(null);
  const zzzRef = useRef(null);
  const bubbleRef = useRef(null);
  const bubbleTextRef = useRef(null);
  const liveRef = useRef(null);
  const engineRef = useRef(null);

  // Defer mounting until after first paint
  useEffect(() => {
    if (!enabled || urlOff) {
      setMounted(false);
      return;
    }

    let cancelled = false;
    const mountNow = () => {
      if (!cancelled) setMounted(true);
    };

    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(mountNow, { timeout: 250 });
      return () => {
        cancelled = true;
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(id);
        }
      };
    }

    const tid = window.setTimeout(mountNow, 50);
    return () => {
      cancelled = true;
      window.clearTimeout(tid);
    };
  }, [enabled, urlOff]);

  // Preload only head.webp and torso.webp when enabled
  useEffect(() => {
    if (!enabled || urlOff || typeof document === 'undefined') return;
    const links = ['/andy/head.webp', '/andy/torso.webp'].map((href) => {
      const existing = document.head.querySelector(`link[rel="preload"][href="${href}"]`);
      if (existing) return null;
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = href;
      document.head.appendChild(link);
      return link;
    });
    return () => {
      links.forEach((link) => {
        if (link && link.parentNode) link.parentNode.removeChild(link);
      });
    };
  }, [enabled, urlOff]);

  // Observe modals, drawers, and cover overlays (ignoring lane card & intro cover)
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const check = () => {
      setOverlayOpen(hasBlockingOverlay());
      setCoverOpen(hasCoverOverlay());
    };
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-andy-cover'] });
    return () => obs.disconnect();
  }, []);

  // Toggle body.andy-active so static bubbles hide when Andy is active (and return on ?andy=off / reduced motion)
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const reduce =
      calmOverride ||
      (typeof window !== 'undefined' && window.matchMedia
        ? Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches)
        : false);
    const active = Boolean(enabled && !urlOff && mounted && !reduce);
    document.body.classList.toggle('andy-active', active);
    return () => document.body.classList.remove('andy-active');
  }, [enabled, urlOff, mounted, calmOverride]);

  // Create & manage engine
  useEffect(() => {
    if (!enabled || urlOff || !mounted) {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
        activeEngine = null;
      }
      return;
    }

    const stage = stageRef.current;
    const shadow = shadowRef.current;
    const thread = threadRef.current;
    const popEl = popRef.current;
    const zzzEl = zzzRef.current;
    const bubbleEl = bubbleRef.current;
    const bubbleTextEl = bubbleTextRef.current;
    const liveEl = liveRef.current;
    if (!stage || !shadow || !thread || !popEl || !zzzEl) return;

    const reduce =
      calmOverride ||
      (typeof window !== 'undefined' && window.matchMedia
        ? Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches)
        : false);

    const isDebug =
      process.env.NODE_ENV !== 'production' ||
      (typeof window !== 'undefined' &&
        (window.location.search.includes('andy-debug') || window.location.search.includes('andy=lab')));

    const handleForget = () => {
      storage.clearAndyKeys();
      if (typeof clearVisitor === 'function') clearVisitor();
    };
    forgetHandler = handleForget;

    const engine = createAndy({
      stage,
      shadow,
      thread,
      popEl,
      zzzEl,
      bubbleEl,
      bubbleTextEl,
      liveEl,
      getScroll: () => window.scrollY || 0,
      getPads: () => collectPads(document),
      reducedMotion: reduce,
      assetBase: '/andy',
      debug: isDebug,
      onForget: handleForget,
    });

    engineRef.current = engine;
    activeEngine = engine;
    engine.suppressSpeedReactions(1200);
    engine.start();
    engine.setPaused(hasBlockingOverlay());

    // Returning visitor greeting once per session (when lane card and cover aren't open)
    if (FEATURES.nameWelcome && !isPathOpen && !hasCoverOverlay() && !hasBlockingOverlay()) {
      const greeted = storage.getSession(STORAGE_KEYS.GREETED);
      const storedName = storage.get(STORAGE_KEYS.NAME);
      const visited = storage.get(STORAGE_KEYS.VISITED);
      if (!greeted) {
        storage.setSession(STORAGE_KEYS.GREETED, '1');
        storage.set(STORAGE_KEYS.VISITED, '1');
        window.setTimeout(() => {
          if (engineRef.current !== engine) return;
          if (storedName) {
            const egg = NAME_EASTER_EGGS[storedName.toLowerCase()];
            if (egg) {
              engine.cue('welcome-egg', { priority: CUE_PRIORITY.SCENE, act: 'laugh', dur: 1800 });
              engine.say(egg, { priority: CUE_PRIORITY.SCENE, ms: 3200, bypassBudget: true });
            } else {
              engine.cue('welcome-back', { priority: CUE_PRIORITY.SCENE, act: 'bow', dur: 1500 });
              engine.say(`Welcome back, ${storedName}!`, {
                priority: CUE_PRIORITY.SCENE,
                ms: 3200,
                bypassBudget: true,
              });
            }
          } else if (!visited) {
            engine.cue('first-wave', { priority: CUE_PRIORITY.SCENE, act: 'waveHello', dur: 2000 });
          }
        }, 1000);
      }
    }

    const onDocClick = (e) => {
      const anchor = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (anchor) {
        engine.suppressSpeedReactions(1200);
      }
    };
    document.addEventListener('click', onDocClick, true);

    return () => {
      document.removeEventListener('click', onDocClick, true);
      engine.destroy();
      if (engineRef.current === engine) {
        engineRef.current = null;
        activeEngine = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, urlOff, mounted]);

  // Update calmMode dynamically from lab
  useEffect(() => {
    if (engineRef.current) {
      const reduce =
        calmOverride ||
        (typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
          : false);
      engineRef.current.setCalmMode(reduce);
    }
  }, [calmOverride]);

  // Pause/resume when blocking overlay changes
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPaused(overlayOpen);
    }
  }, [overlayOpen]);

  // Sync Spotify track
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setSpotifyTrack(liveTrack);
    }
  }, [liveTrack]);

  // Sync sound state to engine
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setSound(soundOn);
    }
  }, [soundOn]);

  const handleToggleSound = (e) => {
    e.stopPropagation();
    setSoundOn((prev) => {
      const next = !prev;
      storage.set(STORAGE_KEYS.SOUND, next ? 'true' : 'false');
      return next;
    });
  };

  const handleToggleEnabled = (e) => {
    e.stopPropagation();
    setEnabled((prev) => {
      const next = !prev;
      storage.set(STORAGE_KEYS.ENABLED, next ? 'true' : 'false');
      return next;
    });
  };

  if (typeof document === 'undefined' || urlOff) return null;

  return createPortal(
    <>
      <div className="andy-sr-only" aria-live="polite" aria-atomic="true" ref={liveRef} />
      {enabled && mounted && (
        <div
          className={`andy-layer${overlayOpen ? ' is-hidden' : ''}${isPathOpen ? ' is-on-lane' : ''}${coverOpen ? ' is-on-cover' : ''}`}
          aria-hidden="true"
        >
          <div className="andy-shadow" ref={shadowRef} />
          <div className="andy-thread" ref={threadRef} />
          <div className="andy-stage" ref={stageRef} />
          <div className="andy-zzz" ref={zzzRef}>
            <span>Z</span>
            <span>z</span>
            <span>z</span>
          </div>
          <div className="andy-pop" ref={popRef}>
            Thud!
          </div>
          <div className="andy-bubble" ref={bubbleRef}>
            <span ref={bubbleTextRef} />
          </div>
        </div>
      )}
      {urlLab && AndyLab && (
        <AndyLab engineRef={engineRef} calmOverride={calmOverride} onCalmChange={setCalmOverride} />
      )}
      <div className="andy-controls">
        {enabled && (
          <button
            type="button"
            className="andy-snd"
            aria-pressed={soundOn}
            onClick={handleToggleSound}
          >
            {soundOn ? 'Sound on' : 'Sound off'}
          </button>
        )}
        <button
          type="button"
          className="andy-toggle"
          aria-pressed={enabled}
          onClick={handleToggleEnabled}
        >
          {enabled ? 'Andy on' : 'Andy off'}
        </button>
      </div>
    </>,
    document.body
  );
};

export default Andy;
