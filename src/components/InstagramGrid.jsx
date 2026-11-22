import React from 'react';
import { FaInstagram } from 'react-icons/fa';
import instagramData from '../data/instagram.json';

// Inline SVGs for media type badges (top-right, accent color, aria-hidden)
const ReelBadge = () => (
  <span className="ig-type-badge" title="Instagram Reel">
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="ig-badge-svg"
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  </span>
);

const CarouselBadge = () => (
  <span className="ig-type-badge" title="Instagram Carousel">
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="ig-badge-svg"
    >
      <rect x="3" y="3" width="13" height="13" rx="1.5" />
      <path d="M7 21h12a2 2 0 0 0 2-2V7" />
    </svg>
  </span>
);

const InstagramGrid = () => {
  return (
    <section className="instagram-section" aria-label="Instagram feed">
      <div className="container">
        <div className="section-head mini">
          <div className="section-meta font-mono">
            <span className="section-num">[04]</span>
            <span className="section-tag">{'VISUAL ARCHIVE // DISPATCHES'}</span>
          </div>
          <h3 className="section-heading-sm font-display">
            ON THE <span className="accent-word">GRAM</span>
          </h3>
          <p className="section-desc">
            Visual dispatches from the lab in Abuja. Code, architecture, late-night iterations, and life outside the terminal.
          </p>
        </div>

        {/* 3 columns x 2 rows grid (5 posts + 1 follow tile) */}
        <div className="ig-grid">
          {instagramData.map((post) => (
            <a
              key={post.id}
              href={post.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ig-tile"
              aria-label={post.caption}
            >
              <div className="ig-tile-img-wrap">
                {/* Media type indicator: Reel or Carousel badge */}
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
                  <span className="ig-tile-view font-mono">VIEW ON INSTAGRAM &rarr;</span>
                </div>
              </div>
            </a>
          ))}

          {/* 6th Tile: Follow @andr_vrse Tile */}
          <a
            href="https://www.instagram.com/andr_vrse/"
            target="_blank"
            rel="noopener noreferrer"
            className="ig-tile ig-follow-tile"
            aria-label="Follow @andr_vrse on Instagram"
          >
            <div className="ig-follow-tile-inner font-mono">
              <div className="ig-follow-icon-box">
                <FaInstagram className="ig-follow-big-icon" />
              </div>
              <span className="ig-follow-tag">{'// SOCIAL STREAM'}</span>
              <h4 className="ig-follow-heading font-display">FOLLOW @ANDR_VRSE</h4>
              <p className="ig-follow-sub">
                Live drops, engineering logs, and behind-the-scenes iterations.
              </p>
              <span className="ig-follow-action">
                OPEN PROFILE &rarr;
              </span>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};

export default InstagramGrid;
