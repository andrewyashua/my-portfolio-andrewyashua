import React from 'react';
import { FaArrowRight } from 'react-icons/fa';

const NavTiles = () => {
  return (
    <section className="nav-tiles-section" aria-label="Quick Navigation">
      <div className="container">
        <div className="nav-tiles-grid">
          {/* Tile 01: WORK */}
          <a href="#work" className="nav-tile-card interactive-tile">
            <div className="tile-top font-mono">
              <span className="tile-index">[01]</span>
              <span className="tile-category">PROJECTS &amp; SYSTEMS</span>
            </div>
            <div className="tile-body">
              <h2 className="tile-title font-display">WORK</h2>
              <p className="tile-desc">
                Products people actually use: anonymous campus networks, AI editorial suites, and e-commerce.
              </p>
            </div>
            <div className="tile-bottom font-mono">
              <span className="tile-tag">4 CORE BUILDS</span>
              <span className="tile-arrow-wrap">
                <FaArrowRight className="tile-arrow" />
              </span>
            </div>
          </a>

          {/* Tile 02: ABOUT */}
          <a href="#about" className="nav-tile-card interactive-tile">
            <div className="tile-top font-mono">
              <span className="tile-index">[02]</span>
              <span className="tile-category">STORY &amp; BACKGROUND</span>
            </div>
            <div className="tile-body">
              <h2 className="tile-title font-display">ABOUT</h2>
              <p className="tile-desc">
                Self-taught developer, solo founder, Wikipedia editor, and essayist based in Abuja.
              </p>
            </div>
            <div className="tile-bottom font-mono">
              <span className="tile-tag">CV &amp; TIMELINE</span>
              <span className="tile-arrow-wrap">
                <FaArrowRight className="tile-arrow" />
              </span>
            </div>
          </a>

          {/* Tile 03: JOURNAL */}
          <a href="#journal" className="nav-tile-card interactive-tile">
            <div className="tile-top font-mono">
              <span className="tile-index">[03]</span>
              <span className="tile-category">ESSAYS &amp; THOUGHTS</span>
            </div>
            <div className="tile-body">
              <h2 className="tile-title font-display">JOURNAL</h2>
              <p className="tile-desc">
                Dispatches from Substack: essays on time, reality, software craftsmanship, and agency.
              </p>
            </div>
            <div className="tile-bottom font-mono">
              <span className="tile-tag">SUBSTACK LINKOUT</span>
              <span className="tile-arrow-wrap">
                <FaArrowRight className="tile-arrow" />
              </span>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};

export default NavTiles;
