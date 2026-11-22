import React, { useState, useEffect, useRef, useMemo } from 'react';
import { tornPolygon } from '../utils/tornPaper';

/**
 * <TornPaper />
 * Renders an authentic torn paper card/panel with frayed fiber underlayer,
 * subtle paper grain texture, and an accent drop shadow.
 *
 * @param {string|number} seed - Unique seed for reproducible tear shape
 * @param {string[]} [sides=['top','right','bottom','left']] - Which sides are torn
 * @param {number} [amplitude=7] - Jag amplitude (4-10px)
 * @param {number} [step=20] - Jag step size (14-28px)
 * @param {boolean} [tape=false] - Whether to render translucent yellow tape at corners
 * @param {string} [tapeCorner='top-right'] - 'top-right' | 'top-left' | 'both'
 * @param {boolean} [isPhoto=false] - Render with photo print white border
 * @param {string} [shadowColor] - Fallback accent color for drop-shadow
 * @param {string} [className] - Additional CSS classes
 * @param {React.ReactNode} children
 */
const TornPaper = ({
  seed = 'card',
  sides = ['top', 'right', 'bottom', 'left'],
  amplitude = 7,
  step = 20,
  tape = false,
  tapeCorner = 'top-right',
  isPhoto = false,
  shadowColor,
  className = '',
  style = {},
  children,
  ...rest
}) => {
  const containerRef = useRef(null);
  const [dims, setDims] = useState({ width: 400, height: 300 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    let timeoutId = null;
    const observer = new ResizeObserver((entries) => {
      if (!entries || !entries.length) return;
      const { width, height } = entries[0].contentRect;
      if (width <= 0 || height <= 0) return;

      // Debounce resize updates to maintain smooth 60fps performance
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setDims({ width: Math.round(width), height: Math.round(height) });
      }, 60);
    });

    observer.observe(el);
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []);

  // Compute paper and fiber polygons
  const surfaceClip = useMemo(() => {
    return tornPolygon(seed, dims.width, dims.height, {
      sides,
      amplitude,
      step,
      inset: isPhoto ? 0 : 2,
    });
  }, [seed, dims.width, dims.height, sides, amplitude, step, isPhoto]);

  const fibreClip = useMemo(() => {
    return tornPolygon(`${seed}-fibre`, dims.width + 4, dims.height + 4, {
      sides,
      amplitude: Math.min(10, amplitude + 2),
      step: Math.max(14, step - 3),
      inset: 0,
    });
  }, [seed, dims.width, dims.height, sides, amplitude, step]);

  const wrapperStyle = {
    filter: shadowColor ? `drop-shadow(8px 8px 0 ${shadowColor})` : undefined,
    ...style,
  };

  return (
    <div
      ref={containerRef}
      className={`torn-paper-wrapper ${isPhoto ? 'is-photo-print' : ''} ${className}`}
      style={wrapperStyle}
      {...rest}
    >
      {/* Off-white frayed fiber layer behind */}
      <div
        className="torn-paper-fibre"
        style={{ clipPath: fibreClip }}
        aria-hidden="true"
      />

      {/* Main paper surface */}
      <div
        className="torn-paper-surface"
        style={{ clipPath: surfaceClip }}
      >
        {/* Subtle paper grain texture */}
        <div className="torn-paper-grain" aria-hidden="true" />
        <div className="torn-paper-content">
          {children}
        </div>
      </div>

      {/* Translucent yellow tape extras */}
      {tape && (tapeCorner === 'top-right' || tapeCorner === 'both') && (
        <div className="torn-tape torn-tape-tr" aria-hidden="true" />
      )}
      {tape && (tapeCorner === 'top-left' || tapeCorner === 'both') && (
        <div className="torn-tape torn-tape-tl" aria-hidden="true" />
      )}
    </div>
  );
};

export default TornPaper;
