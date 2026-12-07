import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import stripsConfig from '../data/strips.json';
import { andyPad } from '../andy';

/**
 * <Flipbook id="..." />
 * A single-panel stop-motion flipbook. One comic panel whose picture
 * changes frame-by-frame with hard cuts (no easing/crossfade).
 *
 * - Preloads frames, starts playback once ~80% loaded
 * - IntersectionObserver pauses when out of view
 * - Click/tap toggles pause/play
 * - prefers-reduced-motion: show first frame + manual PLAY button
 * - Frame counter updated via ref (no React re-render per frame)
 */
const Flipbook = ({ id }) => {
  const config = useMemo(() => stripsConfig.find((s) => s.id === id), [id]);

  const containerRef = useRef(null);
  const frameCounterRef = useRef(null);
  const playBtnRef = useRef(null);

  // Mutable state kept in a ref to avoid re-renders each frame
  const state = useRef({
    images: [],         // HTMLImageElement[]
    loaded: new Set(),
    currentFrame: 0,
    playing: false,
    visible: false,
    timerId: null,
    totalFrames: 0,
    fps: 8,
    playback: 'loop',   // 'loop' | 'pingpong'
    direction: 1,        // 1 or -1 for pingpong
    prefersReducedMotion: false,
  });

  // Pad frame number: "07"
  const pad = useCallback((n, total) => {
    const digits = String(total).length;
    return String(n).padStart(Math.max(2, digits), '0');
  }, []);

  // Show/hide frames by toggling a CSS class (no React re-render)
  const showFrame = useCallback((idx) => {
    const s = state.current;
    if (!s.images.length) return;
    const container = containerRef.current;
    if (!container) return;

    // Find the closest loaded frame if this one isn't ready
    let targetIdx = idx;
    if (!s.loaded.has(idx)) {
      // Find nearest loaded
      for (let d = 1; d < s.totalFrames; d++) {
        if (s.loaded.has((idx + d) % s.totalFrames)) { targetIdx = (idx + d) % s.totalFrames; break; }
        if (s.loaded.has((idx - d + s.totalFrames) % s.totalFrames)) { targetIdx = (idx - d + s.totalFrames) % s.totalFrames; break; }
      }
    }

    // Toggle active class
    const imgs = container.querySelectorAll('.flipbook-frame');
    for (let i = 0; i < imgs.length; i++) {
      if (i === targetIdx) {
        imgs[i].classList.add('flipbook-frame-active');
      } else {
        imgs[i].classList.remove('flipbook-frame-active');
      }
    }

    // Update counter chip text
    if (frameCounterRef.current) {
      frameCounterRef.current.textContent = `FRAME ${pad(targetIdx + 1, s.totalFrames)}/${pad(s.totalFrames, s.totalFrames)}`;
    }

    s.currentFrame = idx;
  }, [pad]);

  // Advance one frame
  const tick = useCallback(() => {
    const s = state.current;
    if (!s.playing || !s.visible) return;

    let next;
    if (s.playback === 'pingpong') {
      next = s.currentFrame + s.direction;
      if (next >= s.totalFrames - 1) { next = s.totalFrames - 1; s.direction = -1; }
      else if (next <= 0) { next = 0; s.direction = 1; }
    } else {
      next = (s.currentFrame + 1) % s.totalFrames;
    }

    showFrame(next);
  }, [showFrame]);

  // Start the interval timer
  const startTimer = useCallback(() => {
    const s = state.current;
    if (s.timerId) clearInterval(s.timerId);
    if (s.fps > 0) {
      s.timerId = setInterval(tick, 1000 / s.fps);
    }
  }, [tick]);

  // Stop the timer
  const stopTimer = useCallback(() => {
    const s = state.current;
    if (s.timerId) {
      clearInterval(s.timerId);
      s.timerId = null;
    }
  }, []);

  // Set play state and update button text
  const setPlaying = useCallback((play) => {
    const s = state.current;
    s.playing = play;
    if (playBtnRef.current) {
      playBtnRef.current.textContent = play ? 'PAUSE' : 'PLAY';
    }
    if (play && s.visible) {
      startTimer();
    } else {
      stopTimer();
    }
  }, [startTimer, stopTimer]);

  // Toggle play/pause
  const togglePlay = useCallback(() => {
    setPlaying(!state.current.playing);
  }, [setPlaying]);

  // Setup: preload images, intersection observer
  useEffect(() => {
    if (!config) return;
    const s = state.current;
    s.totalFrames = config.frames || 32;
    s.fps = config.fps || 8;
    s.playback = config.playback || 'loop';
    s.prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')?.matches
        : false;

    const container = containerRef.current;
    if (!container) return;

    const frameBox = container.querySelector('.flipbook-frame-container');
    if (!frameBox) return;

    let framesInitiated = false;

    const checkAutoplay = () => {
      if (
        !s.playing &&
        !s.prefersReducedMotion &&
        s.visible &&
        s.loaded.size >= Math.ceil(s.totalFrames * 0.8)
      ) {
        setPlaying(true);
      }
    };

    const createFrameImg = (i) => {
      const frameNum = pad(i + 1, s.totalFrames);
      const img = document.createElement('img');
      img.className = config.fit === 'cover'
        ? 'flipbook-frame flipbook-frame-cover'
        : 'flipbook-frame die-cut-sticker';
      img.alt = '';
      img.draggable = false;
      img.src = `/strips/${config.id}/frame-${frameNum}.webp`;

      if (i === 0) {
        img.classList.add('flipbook-frame-active');
        img.fetchPriority = 'high';
      }

      img.onload = () => {
        s.loaded.add(i);
        checkAutoplay();
      };

      if (img.complete && img.naturalWidth > 0) {
        s.loaded.add(i);
      }

      return img;
    };

    // Load first frame immediately so panel has crisp visual with zero layout shift
    const imgs = new Array(s.totalFrames);
    imgs[0] = createFrameImg(0);
    frameBox.appendChild(imgs[0]);
    s.images = imgs;
    showFrame(0);

    // Lazy-load remaining frames when panel approaches viewport
    const loadRemainingFrames = () => {
      if (framesInitiated) return;
      framesInitiated = true;
      for (let i = 1; i < s.totalFrames; i++) {
        imgs[i] = createFrameImg(i);
        frameBox.appendChild(imgs[i]);
      }
      checkAutoplay();
    };

    // If reduced motion, don't auto-play; show PLAY button
    if (s.prefersReducedMotion && playBtnRef.current) {
      playBtnRef.current.textContent = 'PLAY';
    }

    // Near-viewport observer for lazy loading remaining frames
    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadRemainingFrames();
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '400px 0px', threshold: 0 }
    );
    preloadObserver.observe(container);

    // Visibility observer: only run animation while visible
    const observer = new IntersectionObserver(
      ([entry]) => {
        s.visible = entry.isIntersecting;
        if (entry.isIntersecting) {
          loadRemainingFrames();
          if (s.playing) {
            startTimer();
          } else {
            checkAutoplay();
          }
        } else {
          stopTimer();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(container);

    return () => {
      stopTimer();
      preloadObserver.disconnect();
      observer.disconnect();
      imgs.forEach((img) => {
        if (img) {
          try { frameBox.removeChild(img); } catch (e) {}
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config?.id]);

  if (!config) return null;

  const totalFrames = config.frames || 32;
  const aspectRatio =
    config.frameWidth && config.frameHeight
      ? +(config.frameWidth / config.frameHeight).toFixed(4)
      : 0.75;
  const burstText = config.burst || 'CLICK!';
  const burstFontSize = burstText.length > 6 ? '14px' : '20px';

  return (
    <div
      ref={containerRef}
      className="flipbook-panel"
      {...andyPad()}
      data-theme={config.accent || 'work'}
      style={{
        transform: `rotate(${config.tilt || '0deg'})`,
        '--panel-aspect': String(aspectRatio),
      }}
    >
      {/* The main comic panel */}
      <div
        className="flipbook-viewport"
        role="img"
        aria-label={config.alt || `Stop-motion flipbook ${id}`}
        onClick={togglePlay}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePlay(); } }}
        tabIndex={0}
      >
        {/* Conic speed lines backdrop */}
        <div className="flipbook-speed-lines" aria-hidden="true" />
        {/* Halftone dot overlay */}
        <div className="flipbook-halftone" aria-hidden="true" />

        {/* Frame container: images are appended here via DOM (no re-render) */}
        <div className="flipbook-frame-container" />

        {/* Control chips (bottom) */}
        <div className="flipbook-controls">
          <button
            ref={playBtnRef}
            type="button"
            className="cap flipbook-play-btn"
            onClick={(e) => { e.stopPropagation(); togglePlay(); }}
            aria-label="Toggle flipbook playback"
          >
            PLAY
          </button>
          <span
            ref={frameCounterRef}
            className="cap flipbook-counter"
            aria-hidden="true"
          >
            FRAME 01/{pad(totalFrames, totalFrames)}
          </span>
        </div>
      </div>

      {/* Comic extras around the panel */}
      <span className="cap flipbook-caption" aria-hidden="true" style={{ transform: 'rotate(-3deg)' }}>
        {config.caption || 'Meanwhile...'}
      </span>

      <div className="burst flipbook-burst" aria-hidden="true">
        <div className="burst-in" style={{ fontSize: burstFontSize }}>{burstText}</div>
      </div>

      {config.bubble && (
        <div className="bubble flipbook-bubble" aria-hidden="true">
          <span>{config.bubble}</span>
          <div className="tail flipbook-bubble-tail" />
        </div>
      )}
    </div>
  );
};

export default Flipbook;
