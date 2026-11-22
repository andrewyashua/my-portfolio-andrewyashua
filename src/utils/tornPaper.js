/**
 * tornPaper.js - Seeded irregular pixel polygon generator for realistic ripped paper edges.
 *
 * Generates an irregular polygon in PIXELS (amplitude 4-10px, step 14-28px).
 * Pixel values ensure the tear scale remains consistent across both wide and narrow panels.
 */

export function createPrng(seedStr) {
  let h = 2166136261 >>> 0;
  const str = String(seedStr || 'torn-paper-default');
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  }
  return function () {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generate a CSS polygon(...) string with jagged torn edges in pixels.
 *
 * @param {string|number} seed - Deterministic seed for reproducible tear shape
 * @param {number} width - Element width in pixels
 * @param {number} height - Element height in pixels
 * @param {Object} options
 * @param {string[]} [options.sides=['top','right','bottom','left']] - Which sides to tear
 * @param {number} [options.amplitude=7] - Jag amplitude in pixels (4-10px)
 * @param {number} [options.step=20] - Distance between jag vertices in pixels (14-28px)
 * @param {number} [options.inset=0] - Inset offset for layering (e.g. fiber underlayer)
 * @returns {string} CSS polygon(...) value
 */
export function tornPolygon(seed, width, height, options = {}) {
  const w = Math.max(20, Math.round(width || 300));
  const h = Math.max(20, Math.round(height || 200));

  const {
    sides = ['top', 'right', 'bottom', 'left'],
    amplitude = 7,
    step = 20,
    inset = 0,
  } = options;

  const prng = createPrng(seed);
  const points = [];

  // Top edge (left to right)
  if (sides.includes('top')) {
    points.push([0, prng() * amplitude + inset]);
    for (let x = step; x < w - step / 2; x += step) {
      const y = prng() * amplitude + inset;
      points.push([x, y]);
    }
    points.push([w, prng() * amplitude + inset]);
  } else {
    points.push([0, 0]);
    points.push([w, 0]);
  }

  // Right edge (top to bottom)
  if (sides.includes('right')) {
    for (let y = step; y < h - step / 2; y += step) {
      const x = w - (prng() * amplitude + inset);
      points.push([x, y]);
    }
    points.push([w - (prng() * amplitude + inset), h]);
  } else {
    points.push([w, h]);
  }

  // Bottom edge (right to left)
  if (sides.includes('bottom')) {
    for (let x = w - step; x > step / 2; x -= step) {
      const y = h - (prng() * amplitude + inset);
      points.push([x, y]);
    }
    points.push([0, h - (prng() * amplitude + inset)]);
  } else {
    points.push([0, h]);
  }

  // Left edge (bottom to top)
  if (sides.includes('left')) {
    for (let y = h - step; y > step / 2; y -= step) {
      const x = prng() * amplitude + inset;
      points.push([x, y]);
    }
  }

  const coordStrings = points.map(
    ([x, y]) => `${Math.round(x * 10) / 10}px ${Math.round(y * 10) / 10}px`
  );

  return `polygon(${coordStrings.join(', ')})`;
}

/**
 * Generate a horizontal torn strip polygon for full-width dividers.
 */
export function tornStripPolygon(seed, width, height = 36, options = {}) {
  const w = Math.max(20, Math.round(width || 1200));
  const h = Math.max(10, Math.round(height || 36));
  const { amplitude = 6, step = 20, direction = 'both' } = options;
  const prng = createPrng(seed);
  const points = [];

  // Top edge
  if (direction === 'both' || direction === 'top') {
    points.push([0, prng() * amplitude]);
    for (let x = step; x < w - step / 2; x += step) {
      points.push([x, prng() * amplitude]);
    }
    points.push([w, prng() * amplitude]);
  } else {
    points.push([0, 0]);
    points.push([w, 0]);
  }

  // Bottom edge (right to left)
  if (direction === 'both' || direction === 'bottom') {
    points.push([w, h - prng() * amplitude]);
    for (let x = w - step; x > step / 2; x -= step) {
      points.push([x, h - prng() * amplitude]);
    }
    points.push([0, h - prng() * amplitude]);
  } else {
    points.push([w, h]);
    points.push([0, h]);
  }

  return `polygon(${points.map(([x, y]) => `${Math.round(x * 10) / 10}px ${Math.round(y * 10) / 10}px`).join(', ')})`;
}
