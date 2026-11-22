import React, { useState, useEffect } from 'react';
import { FaExternalLinkAlt, FaBookOpen } from 'react-icons/fa';
import SpotifyWidget from './SpotifyWidget';
import Sticker from './Sticker';

const ESSAYS = [
  {
    number: 'ESSAY 01',
    date: 'JUNE 2026',
    title: 'REALITY & TIME — PART 3: THE INFINITE PATHS',
    readTime: '5 MIN READ',
    topic: 'TIME & REALITY',
    link: 'https://notjustandy.substack.com/p/reality-and-time-part-3-the-infinite',
    excerpt:
      'On the lives we almost lived, the choices that quietly vanished, and the one path we call real. Why branching possibilities collapse into the singular thread of our experienced existence.',
  },
  {
    number: 'ESSAY 02',
    date: 'JUNE 2026',
    title: 'REALITY & TIME — PART 2: YESTERDAY NO LONGER EXISTS',
    readTime: '6 MIN READ',
    topic: 'MEMORY & ENTROPY',
    link: 'https://notjustandy.substack.com/p/reality-and-time-part-2-yesterday',
    excerpt:
      'On memory, impermanence, and the versions of yourself that time quietly takes away. An exploration of psychological persistence and the illusion of temporal continuity.',
  },
  {
    number: 'ESSAY 03',
    date: 'JUNE 2026',
    title: 'REALITY & TIME — PART 1: THE TREE OF REALITY',
    readTime: '4 MIN READ',
    topic: 'CHOICE & AGENCY',
    link: 'https://notjustandy.substack.com/p/reality-and-time-part-1-the-tree',
    excerpt:
      'Why every small choice matters more than you think. Understanding deterministic forks, personal agency, and the compounding trajectory of everyday decisions.',
  },
];

const Journal = () => {
  const [lagosTime, setLagosTime] = useState('');
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    const updateTime = () => {
      try {
        const formatter = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Africa/Lagos',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        setLagosTime(formatter.format(new Date()));
      } catch (e) {
        setLagosTime('12:00:00');
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="journal" className="journal-section" data-theme="blue" aria-label="Journal and Essays">
      <div className="container">
        {/* Section Header with Abuja Metadata and live Lagos clock */}
        <div className="journal-header-box">
          <div className="journal-telemetry font-mono">
            <div className="telemetry-item">
              <span className="live-dot" />
              <span>{'VOL. 01 // WRITTEN IN ABUJA, NG'}</span>
            </div>
            <div className="telemetry-item clock-item">
              <span>LAGOS [WAT]:</span>
              <span className="text-accent">{lagosTime || '12:00:00'}</span>
            </div>
            <div className="telemetry-spotify">
              <SpotifyWidget variant="compact" />
            </div>
          </div>

          {/* Creation wide banner with focused crop under clock */}
          <div className="journal-banner-wrap">
            <picture>
              <source srcSet="/images/banner-creation-wide.webp" type="image/webp" />
              <img
                src="/images/banner-creation-wide.jpg"
                alt="Creation fresco — human agency meets artificial intelligence"
                className="journal-banner-img"
                loading="lazy"
              />
            </picture>
            <div className="journal-banner-scrim" />
          </div>

          <div className="section-head" style={{ marginTop: '24px', marginBottom: '16px', position: 'relative' }}>
            <div className="section-head-sticker-slot">
              <Sticker id="cutout-06" size="sm" rotation={-4} shadowColor="blue" />
            </div>
            <div className="section-meta font-mono">
              <span className="section-num">[03]</span>
              <span className="section-tag">DISPATCHES &amp; PHILOSOPHY</span>
            </div>
            <h2 className="section-heading font-display">
              REALITY &amp; <span className="accent-word">TIME</span>
            </h2>
            <p className="section-desc">
              Longform essays on technology, human agency, entropy, and the philosophy of building software that outlives hype cycles. Published on Substack.
            </p>
          </div>

          {/* Substack CTA Linkout */}
          <div className="journal-cta-bar font-mono">
            <span className="substack-badge">
              <FaBookOpen /> ANDREW'S JOURNAL ON SUBSTACK
            </span>
            <a
              href="https://notjustandy.substack.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-solid font-mono"
            >
              READ ON SUBSTACK <FaExternalLinkAlt className="icon-right" />
            </a>
          </div>
        </div>

        {/* Essays List with Hover-Reveal Preview */}
        <div className="essays-list font-mono">
          {ESSAYS.map((essay, idx) => (
            <article
              key={essay.title}
              className={`essay-item ${hoveredIdx === idx ? 'hovered' : ''}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <a
                href={essay.link}
                target="_blank"
                rel="noopener noreferrer"
                className="essay-row-link"
              >
                <div className="essay-meta-left">
                  <span className="essay-num">{essay.number}</span>
                  <span className="essay-date">{essay.date}</span>
                  <span className="essay-topic font-mono">{essay.topic}</span>
                </div>

                <div className="essay-title-col">
                  <h3 className="essay-title font-display">
                    {essay.title}
                  </h3>
                  {/* Hover-reveal excerpt */}
                  <p className="essay-excerpt font-mono">
                    {essay.excerpt}
                  </p>
                </div>

                <div className="essay-meta-right">
                  <span className="essay-readtime">{essay.readTime}</span>
                  <span className="essay-arrow">
                    READ &rarr;
                  </span>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Journal;
