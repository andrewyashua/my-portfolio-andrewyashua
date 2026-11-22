import React, { useMemo } from 'react';
import cutoutsData from '../data/cutouts.json';

const SHADOW_COLORS = ['purple', 'red', 'blue', 'amber'];

/**
 * <Sticker /> - Comic cutout sticker component with white border and hard offset shadow.
 *
 * @param {string|number} id - cutout id (e.g. "cutout-01", 1)
 * @param {number|string} size - max-width of sticker (e.g. 180, "220px", "sm", "md", "lg")
 * @param {number} rotation - rotation angle in degrees (-8 to 8)
 * @param {string} shadowColor - "purple" | "red" | "blue" | "amber" (default cycles by id)
 * @param {boolean|number} float - optional floating animation speed in seconds
 * @param {string} className - extra CSS classes
 * @param {object} style - inline styles
 * @param {string} alt - custom alt text
 * @param {boolean} priority - eager loading
 */
const Sticker = ({
  id = 'cutout-01',
  size = 'md',
  rotation,
  shadowColor,
  float = false,
  className = '',
  style = {},
  alt,
  priority = false,
  ...rest
}) => {
  // Resolve cutout data
  const cutout = useMemo(() => {
    let targetId = typeof id === 'number' ? `cutout-${String(id).padStart(2, '0')}` : id;
    if (!targetId.startsWith('cutout-')) {
      targetId = `cutout-${targetId.padStart(2, '0')}`;
    }
    const found = cutoutsData.find((c) => c.id === targetId);
    return found || cutoutsData[0];
  }, [id]);

  // Determine cutout index for deterministic fallback styling
  const cutoutIndex = useMemo(() => {
    const idx = cutoutsData.findIndex((c) => c.id === cutout.id);
    return idx >= 0 ? idx : 0;
  }, [cutout]);

  // Compute rotation (-8 to 8 degrees)
  const finalRotation = useMemo(() => {
    if (typeof rotation === 'number') {
      return Math.max(-8, Math.min(8, rotation));
    }
    // Default rotation pseudorandomized by cutout index
    const angles = [-6, 4, -3, 7, -5, 3, -7];
    return angles[cutoutIndex % angles.length];
  }, [rotation, cutoutIndex]);

  // Compute shadow color
  const finalShadowColor = useMemo(() => {
    if (shadowColor && SHADOW_COLORS.includes(shadowColor)) {
      return shadowColor;
    }
    return SHADOW_COLORS[cutoutIndex % SHADOW_COLORS.length];
  }, [shadowColor, cutoutIndex]);

  // Compute width size
  const widthStyle = useMemo(() => {
    if (typeof size === 'number') return `${size}px`;
    switch (size) {
      case 'xs':
        return '80px';
      case 'sm':
        return '130px';
      case 'md':
        return '190px';
      case 'lg':
        return '280px';
      case 'xl':
        return '360px';
      default:
        return typeof size === 'string' ? size : '190px';
    }
  }, [size]);

  const floatDuration = typeof float === 'number' ? `${float}s` : '4s';

  return (
    <div
      className={`comic-sticker can-hover ${float ? 'comic-sticker-float' : ''} ${className}`}
      data-shadow={finalShadowColor}
      style={{
        '--sticker-rot': `${finalRotation}deg`,
        '--sticker-float-dur': floatDuration,
        width: widthStyle,
        transform: `rotate(${finalRotation}deg)`,
        ...style,
      }}
      {...rest}
    >
      <picture>
        <source srcSet={cutout.srcSet} type="image/webp" />
        <source srcSet={cutout.srcSetFallback} type="image/png" />
        <img
          src={cutout.srcFallback}
          alt={alt || cutout.alt}
          width={cutout.width}
          height={cutout.height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
        />
      </picture>
    </div>
  );
};

export default Sticker;
