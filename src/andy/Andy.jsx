import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createAndy } from './engine';
import { collectPads } from './usePads';
import './andy.css';

const STORAGE_ENABLED_KEY = 'andy_enabled';
const STORAGE_SOUND_KEY = 'andy_sound';

const OVERLAY_SELECTOR =
  '.comic-loader-overlay, .comic-mobile-drawer, .comic-visitor-modal-overlay, .comic-path-modal-overlay, [role="dialog"]';

function readStoredBool(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (val === 'true') return true;
    if (val === 'false') return false;
  } catch (e) {}
  return fallback;
}

function writeStoredBool(key, value) {
  try {
    localStorage.setItem(key, value ? 'true' : 'false');
  } catch (e) {}
}

function hasOpenOverlay() {
  if (typeof document === 'undefined') return false;
  return Boolean(document.querySelector(OVERLAY_SELECTOR));
}

const Andy = () => {
  const [enabled, setEnabled] = useState(() => readStoredBool(STORAGE_ENABLED_KEY, true));
  const [soundOn, setSoundOn] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(() => hasOpenOverlay());
  const [mounted, setMounted] = useState(false);

  const stageRef = useRef(null);
  const shadowRef = useRef(null);
  const threadRef = useRef(null);
  const popRef = useRef(null);
  const zzzRef = useRef(null);
  const engineRef = useRef(null);

  // Defer mounting until after first paint
  useEffect(() => {
    if (!enabled) {
      setMounted(false);
      return;
    }

    let cancelled = false;
    const mountNow = () => {
      if (!cancelled) setMounted(true);
    };

    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(mountNow, { timeout: 800 });
      return () => {
        cancelled = true;
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(id);
        }
      };
    }

    const tid = window.setTimeout(mountNow, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(tid);
    };
  }, [enabled]);

  // Preload only head.webp and torso.webp when enabled
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;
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
  }, [enabled]);

  // Observe modals, drawers, and loader overlays
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const check = () => setOverlayOpen(hasOpenOverlay());
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  // Create & manage the engine
  useEffect(() => {
    if (!enabled || !mounted) {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
      return;
    }

    const stage = stageRef.current;
    const shadow = shadowRef.current;
    const thread = threadRef.current;
    const popEl = popRef.current;
    const zzzEl = zzzRef.current;
    if (!stage || !shadow || !thread || !popEl || !zzzEl) return;

    const reduce =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

    const isDebug =
      process.env.NODE_ENV !== 'production' ||
      (typeof window !== 'undefined' && window.location.search.includes('andy-debug'));

    const engine = createAndy({
      stage,
      shadow,
      thread,
      popEl,
      zzzEl,
      getScroll: () => window.scrollY || 0,
      getPads: () => collectPads(document),
      reducedMotion: reduce,
      assetBase: '/andy',
      debug: isDebug,
    });

    engineRef.current = engine;
    engine.suppressSpeedReactions(1200);
    engine.start();
    engine.setPaused(hasOpenOverlay());

    // Suppress speed reactions on anchor link clicks (#work, #about, etc.)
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
      }
    };
  }, [enabled, mounted]);

  // Pause/resume when overlay state changes
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPaused(overlayOpen);
    }
  }, [overlayOpen]);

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
      writeStoredBool(STORAGE_SOUND_KEY, next);
      return next;
    });
  };

  const handleToggleEnabled = (e) => {
    e.stopPropagation();
    setEnabled((prev) => {
      const next = !prev;
      writeStoredBool(STORAGE_ENABLED_KEY, next);
      return next;
    });
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {enabled && mounted && (
        <div className={`andy-layer${overlayOpen ? ' is-hidden' : ''}`} aria-hidden="true">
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
        </div>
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
