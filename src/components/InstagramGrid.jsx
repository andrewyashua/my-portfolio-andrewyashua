import React from 'react';
import { FaInstagram } from 'react-icons/fa';
import instagramData from '../data/instagram.json';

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
                    width="400"
                    height="400"
                  />
                </picture>
                <div className="ig-tile-overlay">
                  <p className="ig-tile-caption font-mono">{post.caption}</p>
                  <span className="ig-tile-view font-mono">VIEW POST &rarr;</span>
                </div>
              </div>
            </a>
          ))}
        </div>

        <div className="ig-follow-bar font-mono">
          <a
            href="https://instagram.com/andrewblaq_" // TODO: Replace with your verified handle if different
            target="_blank"
            rel="noopener noreferrer"
            className="btn-wire"
          >
            <FaInstagram className="btn-icon-left" />
            {'FOLLOW @ANDREWBLAQ_ [TODO HANDLE]'}
          </a>
        </div>
      </div>
    </section>
  );
};

export default InstagramGrid;
