import React from 'react';
import { FaInstagram } from 'react-icons/fa';
import instagramData from '../data/instagram.json';
import TornPaper from './TornPaper';
import { SquiggleUnderline, DoodleStar } from './Doodles';
import { andyPad } from '../andy';

// Inline SVGs for media type badges (top-right, accent color, aria-hidden)
const ReelBadge = () => (
  <span className="cap ig-type-badge" title="Instagram Reel">
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="ig-badge-svg"
    >
      <path d="M8 5v14l11-7z" />
    </svg>
    <span>REEL</span>
  </span>
);

const CarouselBadge = () => (
  <span className="cap ig-type-badge" title="Instagram Carousel">
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="ig-badge-svg"
    >
      <rect x="3" y="3" width="13" height="13" rx="1.5" />
      <path d="M7 21h12a2 2 0 0 0 2-2V7" />
    </svg>
    <span>MULTI</span>
  </span>
);

const TILE_TILTS = ['-1.3deg', '1.1deg', '-0.8deg', '1.4deg', '-1.1deg'];

const InstagramGrid = () => {
  return (
    <section
      className="instagram-section"
      data-theme="journal"
      aria-label="Instagram feed"
    >
      <div className="container">
        <div className="comic-ig-header" {...andyPad()}>
          <div className="comic-ig-header-left">
            <div className="comic-ig-meta">
              <span className="cap">[04] // VISUAL ARCHIVE // DISPATCHES</span>
              <DoodleStar color="var(--yellow)" size={28} />
            </div>
            <h3 className="comic-ig-heading font-comic">
              ON THE <span style={{ color: 'var(--accent)' }}>GRAM</span>
            </h3>
            <SquiggleUnderline color="var(--accent)" className="comic-ig-squiggle" />
            <p className="section-desc">
              Visual dispatches from the lab in Abuja. Code, architecture, late-night iterations, and life outside the terminal.
            </p>
          </div>

          <div className="burst comic-ig-burst boiling-line" aria-hidden="true">
            <div className="burst-in" style={{ fontSize: '20px' }}>SNAPS!</div>
          </div>
        </div>

        {/* 3 columns x 2 rows grid (5 torn photo prints + 1 comic follow card) */}
        <div className="ig-grid">
          {instagramData.map((post, idx) => (
            <TornPaper
              key={post.id}
              seed={`ig-tile-${post.id}`}
              isPhoto={true}
              amplitude={5}
              tape={idx % 2 === 0}
              tapeCorner={idx % 2 === 0 ? 'top-left' : 'top-right'}
              className="comic-ig-card"
              style={{ transform: `rotate(${TILE_TILTS[idx % TILE_TILTS.length]})` }}
              {...(idx === 0 || idx === 2 || idx === 4 ? andyPad() : {})}
            >
              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ig-tile"
                aria-label={post.caption}
              >
                <div className="ig-tile-img-wrap">
                  {post.type === 'reel' && <ReelBadge />}
                  {post.type === 'carousel' && <CarouselBadge />}

                  <picture>
                    <source
                      srcSet={post.image.replace('.jpg', '.webp')}
                      type="image/webp"
                    />
                    <img
                      src={post.image}
                      alt={post.caption}
                      className="ig-tile-img"
                      loading="lazy"
                      width="1080"
                      height="1080"
                    />
                  </picture>

                  <div className="ig-tile-overlay">
                    <p className="ig-tile-caption font-mono">{post.caption}</p>
                    <span className="ig-tile-view font-mono">VIEW ON INSTAGRAM →</span>
                  </div>
                </div>
              </a>
            </TornPaper>
          ))}

          {/* 6th Tile: Torn Paper Comic Follow Card */}
          <TornPaper
            seed="ig-follow-tile"
            amplitude={6}
            tape={true}
            tapeCorner="top-right"
            className="comic-ig-card comic-ig-follow-card"
            style={{ transform: 'rotate(1.2deg)' }}
            {...andyPad()}
          >
            <a
              href="https://www.instagram.com/andr_vrse/"
              target="_blank"
              rel="noopener noreferrer"
              className="ig-follow-tile"
              aria-label="Follow @andr_vrse on Instagram"
            >
              <div className="ig-follow-tile-inner font-mono">
                <div className="ig-follow-icon-box">
                  <FaInstagram className="ig-follow-big-icon" />
                </div>
                <span className="cap">{'// SOCIAL STREAM'}</span>
                <h4 className="ig-follow-heading font-comic">FOLLOW @ANDR_VRSE</h4>
                <p className="ig-follow-sub">
                  Live drops, engineering logs, and behind-the-scenes iterations.
                </p>
                <span className="btn ig-follow-action">
                  OPEN PROFILE →
                </span>
              </div>
            </a>
          </TornPaper>
        </div>
      </div>
    </section>
  );
};

export default InstagramGrid;
