import React, { useEffect, useRef, useState } from 'react';

/**
 * Hand-drawn SVG Doodles that draw themselves once when scrolled into view.
 * Respects prefers-reduced-motion.
 */

// Hook to trigger draw animation once when in view
function useInViewDraw() {
  const ref = useRef(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, drawn];
}

/**
 * Squiggle underline under section headings
 */
export const SquiggleUnderline = ({ color = 'var(--accent)', className = '' }) => {
  const [ref, drawn] = useInViewDraw();

  return (
    <svg
      ref={ref}
      viewBox="0 0 240 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`comic-doodle doodle-squiggle ${drawn ? 'is-drawn' : ''} ${className}`}
      aria-hidden="true"
    >
      <path
        d="M3 12 Q 35 2, 65 11 T 125 10 T 185 11 T 237 8"
        stroke={color}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * Hand-drawn circle around a word (e.g. "actually")
 * Wraps the word in an inline-block span and encircles it with an organic hand-drawn SVG ellipse.
 */
export const HandCircle = ({ children, color = 'var(--accent)', className = '' }) => {
  const [ref, drawn] = useInViewDraw();

  return (
    <span ref={ref} className={`doodle-circle-wrap ${className}`}>
      <span className="doodle-circle-text">{children}</span>
      <svg
        viewBox="0 0 240 90"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`comic-doodle doodle-circle ${drawn ? 'is-drawn' : ''}`}
        aria-hidden="true"
      >
        <path
          d="M 32 38 C 28 14, 92 6, 152 7 C 206 8, 235 24, 231 52 C 226 77, 162 85, 92 84 C 26 83, 6 66, 8 45 C 10 22, 64 12, 126 10"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
};

/**
 * Hand-drawn comic arrow
 */
export const DoodleArrow = ({
  color = 'var(--accent)',
  direction = 'right',
  rotation = 0,
  className = '',
}) => {
  const [ref, drawn] = useInViewDraw();

  return (
    <svg
      ref={ref}
      viewBox="0 0 80 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: `rotate(${rotation}deg)` }}
      className={`comic-doodle doodle-arrow ${drawn ? 'is-drawn' : ''} ${className}`}
      aria-hidden="true"
    >
      {/* Curved shaft */}
      <path
        d="M 10 35 Q 40 45, 68 18"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Arrow head */}
      <path
        d="M 48 14 L 70 16 L 62 34"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * Hand-drawn comic star
 */
export const DoodleStar = ({ color = 'var(--accent)', size = 32, className = '' }) => {
  const [ref, drawn] = useInViewDraw();

  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`comic-doodle doodle-star ${drawn ? 'is-drawn' : ''} ${className}`}
      aria-hidden="true"
    >
      <path
        d="M 20 3 L 24 14 L 36 15 L 27 23 L 30 35 L 20 28 L 10 35 L 13 23 L 4 15 L 16 14 Z"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
