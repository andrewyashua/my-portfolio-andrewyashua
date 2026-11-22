import React, { useMemo } from 'react';
import stripsConfig from '../data/strips.json';

const FilmStrip = ({ id }) => {
  const config = useMemo(() => {
    return stripsConfig.find((s) => s.id === id);
  }, [id]);

  if (!config) return null;

  const totalFrames = config.frames || 12;
  const frames = Array.from({ length: totalFrames }, (_, i) => i + 1);
  // Duplicate for seamless infinite loop
  const duplicatedFrames = [...frames, ...frames];

  return (
    <section
      className="film-strip-band"
      aria-label={config.alt || `Stop-motion film strip ${id}`}
      data-strip-id={id}
    >
      {/* Top Sprocket Holes */}
      <div className="film-strip-sprockets top" aria-hidden="true" />

      {/* Horizontally scrollable viewport with stop-motion discrete steps */}
      <div className="film-strip-scroll-container">
        <div className="film-strip-track">
          {duplicatedFrames.map((frameNum, idx) => {
            const padNum = String(frameNum).padStart(2, '0');
            const totalPad = String(totalFrames).padStart(2, '0');
            const isAlt = idx % 2 === 1;
            const tilt = isAlt ? '1.5deg' : '-1.5deg';

            return (
              <div
                key={`${frameNum}-${idx}`}
                className="film-strip-panel"
                style={{
                  transform: `rotate(${tilt})`,
                }}
              >
                <div className="film-strip-panel-inner">
                  {/* Halftone accent backdrop */}
                  <div className="film-strip-panel-bg" aria-hidden="true" />

                  {/* Frame image with die-cut outline and hard accent shadow */}
                  <img
                    src={`/strips/${id}/frame-${padNum}.webp`}
                    alt={`${config.alt} - frame ${padNum}`}
                    className="film-strip-frame-img"
                    width={360}
                    height={480}
                  />

                  {/* Mono caption chip */}
                  <span className="film-strip-cap font-mono" aria-hidden="true">
                    {`${padNum}/${totalPad}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Sprocket Holes */}
      <div className="film-strip-sprockets bottom" aria-hidden="true" />
    </section>
  );
};

export default FilmStrip;
