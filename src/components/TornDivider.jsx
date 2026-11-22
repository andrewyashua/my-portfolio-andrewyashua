import React, { useRef, useState, useEffect, useMemo } from 'react';
import { tornStripPolygon } from '../utils/tornPaper';
import Sticker from './Sticker';

/**
 * <TornDivider />
 * Full-width jagged torn paper divider overlapping section boundaries.
 * Optionally features a cutout sticker peeking over the torn ridge.
 */
const TornDivider = ({
  seed = 'divider',
  accent = 'var(--paper)',
  height = 42,
  peekingCutoutId,
  peekingSide = 'right',
  className = '',
}) => {
  const ref = useRef(null);
  const [width, setWidth] = useState(1440);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) {
        setWidth(Math.round(entry.contentRect.width));
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const clipPath = useMemo(() => {
    return tornStripPolygon(seed, width, height, { amplitude: 7, step: 22, direction: 'both' });
  }, [seed, width, height]);

  const fibreClipPath = useMemo(() => {
    return tornStripPolygon(`${seed}-fibre`, width, height + 4, { amplitude: 9, step: 18, direction: 'both' });
  }, [seed, width, height]);

  return (
    <div ref={ref} className={`torn-divider-wrap ${className}`} style={{ height: `${height}px` }}>
      {/* Peeking cutout sticker if configured */}
      {peekingCutoutId && (
        <div className={`torn-divider-peeker peeker-${peekingSide}`}>
          <Sticker
            id={peekingCutoutId}
            size={210}
            rotation={peekingSide === 'right' ? 3 : -3}
            shadowColor="var(--accent)"
            className="divider-peeking-sticker"
          />
        </div>
      )}

      {/* Fibre underlayer */}
      <div
        className="torn-divider-fibre"
        style={{ clipPath: fibreClipPath, height: `${height + 4}px` }}
        aria-hidden="true"
      />

      {/* Main torn paper strip */}
      <div
        className="torn-divider-strip"
        style={{ clipPath, backgroundColor: accent, height: `${height}px` }}
        aria-hidden="true"
      />
    </div>
  );
};

export default TornDivider;
