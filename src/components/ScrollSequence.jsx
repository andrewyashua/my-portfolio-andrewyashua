import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import scrollVideosConfig from '../data/scrollVideos.json';

/**
 * <ScrollSequence />
 * Comic-themed scroll-driven video sequence holding a <canvas> inside a sticky splash panel.
 *
 * @param {string} id - Sequence identifier matching scrollVideos.json
 */
const ScrollSequence = ({ id }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const rafIdRef = useRef(null);
  const imagesRef = useRef(new Map()); // Map<number, HTMLImageElement>
  const loadedIndicesRef = useRef(new Set());
  const posterRef = useRef(null);
  const progressRef = useRef(0);

  const [hasError, setHasError] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadedRatio, setLoadedRatio] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Look up config
  const config = useMemo(() => {
    return scrollVideosConfig.find((v) => v.id === id);
  }, [id]);

  const totalFrames = config?.frames || 75;

  // Detect mobile & prefers-reduced-motion
  useEffect(() => {
    const checkMedia = () => {
      setIsMobile(window.innerWidth <= 640);
      const prm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)')?.matches : false;
      setPrefersReducedMotion(Boolean(prm));
    };

    checkMedia();
    window.addEventListener('resize', checkMedia, { passive: true });
    return () => window.removeEventListener('resize', checkMedia);
  }, []);

  // IntersectionObserver: Lazy-init near viewport & run loop only when in view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !config) return;

    // Preload trigger when approaching
    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsNearViewport(true);
        }
      },
      { rootMargin: '300px 0px 300px 0px' }
    );
    nearObserver.observe(el);

    // Active animation loop trigger
    const inViewObserver = new IntersectionObserver(
      (entries) => {
        setIsInViewport(entries[0].isIntersecting);
      },
      { rootMargin: '0px 0px 0px 0px' }
    );
    inViewObserver.observe(el);

    return () => {
      nearObserver.disconnect();
      inViewObserver.disconnect();
    };
  }, [config]);

  // Frame URL builder
  const getFrameUrl = useCallback(
    (index) => {
      const pad = String(index).padStart(3, '0');
      const suffix = isMobile ? '-480w.webp' : '.webp';
      return `/sequences/${id}/frame-${pad}${suffix}`;
    },
    [id, isMobile]
  );

  const getPosterUrl = useCallback(() => {
    return isMobile ? `/sequences/${id}/poster-480w.webp` : `/sequences/${id}/poster.webp`;
  }, [id, isMobile]);

  // Load poster image immediately
  useEffect(() => {
    if (!config) return;
    const img = new Image();
    img.src = getPosterUrl();
    img.onload = () => {
      posterRef.current = img;
      // Draw initial poster on canvas
      drawFrameToCanvas(img);
    };
    img.onerror = () => {
      // If poster fails, mark as missing sequence so nothing renders
      console.warn(`[ScrollSequence] Failed to load poster for sequence: ${id}`);
      setHasError(true);
    };
  }, [config, id, getPosterUrl]);

  // Priority background loader for frames (first, middle, last, then rest)
  useEffect(() => {
    if (!isNearViewport || !config || prefersReducedMotion) return;

    let isCancelled = false;
    const loadedIndices = loadedIndicesRef.current;
    const images = imagesRef.current;

    // Loading order
    const mid = Math.floor(totalFrames / 2);
    const priority = [1, mid, totalFrames];
    const rest = [];
    for (let i = 1; i <= totalFrames; i++) {
      if (!priority.includes(i)) rest.push(i);
    }
    const loadOrder = [...priority, ...rest];

    let loadedCount = loadedIndices.size;
    const loadNext = (orderIndex) => {
      if (isCancelled || orderIndex >= loadOrder.length) return;

      const frameIdx = loadOrder[orderIndex];
      if (images.has(frameIdx)) {
        loadNext(orderIndex + 1);
        return;
      }

      const img = new Image();
      img.src = getFrameUrl(frameIdx);
      img.onload = () => {
        if (isCancelled) return;
        images.set(frameIdx, img);
        loadedIndices.add(frameIdx);
        loadedCount++;
        setLoadedRatio(loadedCount / totalFrames);

        // Keep sliding window cache reasonable (max 90 images)
        if (images.size > 90) {
          const keys = Array.from(images.keys());
          // delete frames furthest away from priority
          for (const k of keys) {
            if (!priority.includes(k) && images.size > 80) {
              images.delete(k);
            }
          }
        }

        // Parallel chunk next frame
        loadNext(orderIndex + 1);
      };
      img.onerror = () => {
        if (isCancelled) return;
        // Non-fatal, skip to next
        loadNext(orderIndex + 1);
      };
    };

    // Spin up 3 concurrent preload workers
    loadNext(0);
    loadNext(1);
    loadNext(2);

    return () => {
      isCancelled = true;
    };
  }, [isNearViewport, config, totalFrames, getFrameUrl, prefersReducedMotion]);

  // Canvas drawing helper with auto aspect ratio scaling
  const drawFrameToCanvas = (img) => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    if (w === 0 || h === 0) return;

    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.scale(dpr, dpr);
    }

    ctx.clearRect(0, 0, w, h);

    // Contain aspect ratio draw
    const imgRatio = (img.naturalWidth || img.width) / (img.naturalHeight || img.height);
    const canvasRatio = w / h;
    let drawW = w;
    let drawH = h;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawH = h;
      drawW = h * imgRatio;
      offsetX = (w - drawW) / 2;
    } else {
      drawW = w;
      drawH = w / imgRatio;
      offsetY = (h - drawH) / 2;
    }

    try {
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    } catch (e) {
      // Ignore transient drawImage glitches
    }
  };

  // Find nearest loaded frame index
  const getNearestLoadedImage = (targetIndex) => {
    const images = imagesRef.current;
    if (images.has(targetIndex)) return images.get(targetIndex);

    // Search closest
    let bestDist = Infinity;
    let bestImg = null;
    images.forEach((img, idx) => {
      const dist = Math.abs(idx - targetIndex);
      if (dist < bestDist) {
        bestDist = dist;
        bestImg = img;
      }
    });

    return bestImg || posterRef.current;
  };

  // Main scroll loop with lerping
  useEffect(() => {
    if (!isInViewport || !config || prefersReducedMotion) return;

    let targetProgress = 0;
    let currentProgress = progressRef.current;

    const calculateScrollProgress = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      if (scrollableDistance <= 0) {
        targetProgress = 0;
        return;
      }

      const p = -rect.top / scrollableDistance;
      targetProgress = Math.max(0, Math.min(1, p));
    };

    const renderLoop = () => {
      calculateScrollProgress();

      // Light lerp for smooth scrubbing forward and backward
      currentProgress += (targetProgress - currentProgress) * 0.15;
      if (Math.abs(targetProgress - currentProgress) < 0.0005) {
        currentProgress = targetProgress;
      }

      progressRef.current = currentProgress;
      setProgress(currentProgress);

      // Start scrubbing once about 40% are loaded, or fallback to poster/nearest
      const targetFrame = Math.min(
        totalFrames,
        Math.max(1, Math.round(currentProgress * (totalFrames - 1)) + 1)
      );

      const frameImage = getNearestLoadedImage(targetFrame);
      if (frameImage) {
        drawFrameToCanvas(frameImage);
      }

      rafIdRef.current = requestAnimationFrame(renderLoop);
    };

    rafIdRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [isInViewport, config, totalFrames, prefersReducedMotion]);

  // Reduced motion fallback
  useEffect(() => {
    if (prefersReducedMotion && posterRef.current) {
      drawFrameToCanvas(posterRef.current);
    }
  }, [prefersReducedMotion]);

  // Handle window resize re-draw
  useEffect(() => {
    const onResize = () => {
      const curP = progressRef.current;
      const targetFrame = Math.min(
        totalFrames,
        Math.max(1, Math.round(curP * (totalFrames - 1)) + 1)
      );
      const frameImage = getNearestLoadedImage(targetFrame);
      if (frameImage) {
        drawFrameToCanvas(frameImage);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [totalFrames]);

  // If config not found or critical error, render nothing (no empty space or errors)
  if (!config || hasError) {
    return null;
  }

  const scrollLength = config.scrollLength || '250vh';
  const captions = config.captions || [];

  return (
    <div
      ref={containerRef}
      className="scroll-sequence-wrapper"
      style={{ height: prefersReducedMotion ? 'auto' : scrollLength }}
      data-sequence-id={id}
    >
      <div className="scroll-sequence-sticky-panel comic-halftone-bg">
        {/* Comic ink borders */}
        <div className="comic-panel-frame" aria-hidden="true" />

        {/* Comic halftone accent dots overlay */}
        <div className="comic-halftone-overlay" aria-hidden="true" />

        {/* Interactive Canvas */}
        <canvas
          ref={canvasRef}
          className="scroll-sequence-canvas"
          role="img"
          aria-label={config.alt || `Motion sequence for ${id}`}
        />

        {/* Comic Captions & Sound-effect bursts driven by scroll progress */}
        <div className="scroll-sequence-captions-layer" aria-live="polite">
          {captions.map((caption, idx) => {
            // Distance from current progress
            const dist = Math.abs(progress - caption.at);
            const isVisible = prefersReducedMotion || dist < 0.12;
            const opacity = prefersReducedMotion ? 1 : Math.max(0, 1 - dist / 0.12);
            const scale = prefersReducedMotion ? 1 : 0.85 + 0.25 * opacity;

            if (!isVisible && !prefersReducedMotion) return null;

            const isBurst = caption.type === 'burst' || /!|POW|BOOM|KAPOW/i.test(caption.text);

            return (
              <div
                key={idx}
                className={`comic-caption-item ${isBurst ? 'comic-burst-wrap' : 'comic-caption-wrap'}`}
                style={{
                  opacity,
                  transform: `scale(${scale})`,
                  pointerEvents: isVisible ? 'auto' : 'none',
                }}
              >
                {isBurst ? (
                  <span className="comic-burst">{caption.text}</span>
                ) : (
                  <div className="comic-caption-box">
                    <span className="comic-caption-prefix font-mono">SCENE // </span>
                    <span className="comic-caption-text">{caption.text}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Comic issue tag pill in corner */}
        <div className="comic-panel-corner-tag font-mono" aria-hidden="true">
          <span>{`SEQ // ${id.toUpperCase()}`}</span>
          {loadedRatio < 0.4 && !prefersReducedMotion && (
            <span className="comic-loading-badge">BUFFERING...</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScrollSequence;
