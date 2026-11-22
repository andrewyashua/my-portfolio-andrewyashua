import React, { useMemo } from 'react';
import cutoutsData from '../data/cutouts.json';
import stickerPlacements from '../data/stickerPlacements.json';

const SHADOW_COLORS = ['purple', 'red', 'blue', 'amber'];

/**
 * <Sticker /> - Comic cutout sticker component with white die-cut border and hard offset shadow.
 * Supports placements defined in src/data/stickerPlacements.json.
 *
 * @param {string} [placement] - Placement key from stickerPlacements.json
 * @param {string|number} [id] - cutout id (e.g. "cutout-01", "portrait-cutout")
 * @param {number|string} [size] - height or width in px (desktop >= 160px)
 * @param {number} [rotation] - rotation angle in degrees (-8 to 8)
 * @param {string} [shadowColor] - "purple" | "red" | "blue" | "amber" | "var(--accent)"
 * @param {boolean|number} [float] - optional floating animation speed
 * @param {boolean} [wiggle=true] - boiling-line stepped wiggle animation
 * @param {string} [className] - extra CSS classes
 * @param {object} [style] - inline styles
 * @param {string} [alt] - custom alt text
 * @param {boolean} [priority=false] - eager loading
 */
const Sticker = ({
  placement,
  id,
  size,
  rotation,
  shadowColor,
  float = false,
  wiggle = true,
  className = '',
  style = {},
  alt,
  priority = false,
  ...rest
}) => {
  // Resolve placement if provided
  const placementConfig = useMemo(() => {
    if (!placement) return null;
    return stickerPlacements.find((p) => p.id === placement);
  }, [placement]);

  const targetId = id || placementConfig?.cutoutId || 'cutout-01';

  // Handle special portrait cutout (hands over face)
  const isPortraitCutout = targetId === 'portrait-cutout';

  // Resolve cutout data from cutouts.json
  const cutout = useMemo(() => {
    if (isPortraitCutout) {
      return {
        id: 'portrait-cutout',
        srcFallback: '/images/portrait-cutout.png',
        srcSet: '/images/portrait-cutout.png',
        srcSetFallback: '/images/portrait-cutout.png',
        width: 1086,
        height: 1448,
        alt: 'Andy hands over face cutout sticker',
      };
    }

    let cleanId = typeof targetId === 'number' ? `cutout-${String(targetId).padStart(2, '0')}` : targetId;
    if (!cleanId.startsWith('cutout-')) {
      cleanId = `cutout-${cleanId.padStart(2, '0')}`;
    }
    const found = cutoutsData.find((c) => c.id === cleanId);
    return found || cutoutsData[0];
  }, [targetId, isPortraitCutout]);

  const cutoutIndex = useMemo(() => {
    if (isPortraitCutout) return 2;
    const idx = cutoutsData.findIndex((c) => c.id === cutout.id);
    return idx >= 0 ? idx : 0;
  }, [cutout, isPortraitCutout]);

  // Compute rotation (-8 to 8 degrees)
  const finalRotation = useMemo(() => {
    if (typeof rotation === 'number') {
      return Math.max(-8, Math.min(8, rotation));
    }
    if (placementConfig && typeof placementConfig.rotate === 'number') {
      return Math.max(-8, Math.min(8, placementConfig.rotate));
    }
    const angles = [-4, 3, -2, 5, -5, 2, -3];
    return angles[cutoutIndex % angles.length];
  }, [rotation, placementConfig, cutoutIndex]);

  // Compute shadow color
  const finalShadowColor = useMemo(() => {
    if (shadowColor) return shadowColor;
    return SHADOW_COLORS[cutoutIndex % SHADOW_COLORS.length];
  }, [shadowColor, cutoutIndex]);

  // Compute size in px (defaults to desktop min 160px)
  const rawSize = size || placementConfig?.size || 200;
  const heightStyle = typeof rawSize === 'number' ? `${rawSize}px` : rawSize;

  const floatDuration = typeof float === 'number' ? `${float}s` : '4s';

  return (
    <div
      className={`comic-sticker can-hover ${wiggle ? 'boiling-line' : ''} ${float ? 'comic-sticker-float' : ''} ${className}`}
      data-shadow={finalShadowColor}
      style={{
        '--sticker-rot': `${finalRotation}deg`,
        '--base-rot': `${finalRotation}deg`,
        '--sticker-float-dur': floatDuration,
        '--sticker-h': heightStyle,
        height: heightStyle,
        width: 'auto',
        transform: `rotate(${finalRotation}deg)`,
        ...style,
      }}
      {...rest}
    >
      <picture>
        {cutout.srcSet && <source srcSet={cutout.srcSet} type="image/webp" />}
        {cutout.srcSetFallback && <source srcSet={cutout.srcSetFallback} type="image/png" />}
        <img
          src={cutout.srcFallback}
          alt={alt || placementConfig?.alt || cutout.alt}
          width={cutout.width}
          height={cutout.height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
          className="die-cut-sticker sticker-img"
          style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
        />
      </picture>
    </div>
  );
};

export default Sticker;
