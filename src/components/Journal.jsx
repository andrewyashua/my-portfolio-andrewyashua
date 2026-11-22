import React, { useState, useEffect } from 'react';
import { FaExternalLinkAlt, FaBookOpen } from 'react-icons/fa';
import SpotifyWidget from './SpotifyWidget';

const ESSAYS = [
  {
    number: 'ESSAY 01',
    date: 'OCTOBER 2026',
    title: 'THE ILLUSION OF REVERSIBILITY: WHY SPEED IS THE ONLY MOAT IN SOLO SOFTWARE',
    readTime: '8 MIN READ',
    topic: 'SOFTWARE & VELOCITY',
    link: 'https://substack.com', // TODO: Replace with your actual Substack essay URL
    excerpt:
      'Most software failures aren\'t caused by poor code; they are caused by hesitation. In solo engineering, every day an idea sits in staging is a day reality moves ahead of you. Here is why rapid production deployment beats endless architecture reviews every time.',
  },
  {
    number: 'ESSAY 02',
    date: 'AUGUST 2026',
    title: 'TIME, ENTROPY, AND HUMAN MEMORY: NOTES ON BUILDING EPHEMERAL NETWORKS',
    readTime: '12 MIN READ',
    topic: 'PHILOSOPHY & SYSTEMS',
    link: 'https://substack.com', // TODO: Replace with your actual Substack essay URL
    excerpt:
      'The modern internet suffers from digital permanence. When human conversations are archived forever, people perform instead of speaking truthfully. Designing Camply taught me that intentional ephemerality is the foundation of genuine community.',
  },
  {
    number: 'ESSAY 03',
    date: 'MAY 2026',
    title: 'AGAINST CORPORATE SOFTWARE: WHY I EDIT WIKIPEDIA AT 2 AM',
    readTime: '6 MIN READ',
    topic: 'KNOWLEDGE & BIAS',
    link: 'https://substack.com', // TODO: Replace with your actual Substack essay URL
    excerpt:
      'Commercial platforms optimize for screen addiction and advertising revenue. Wikipedia remains one of the last stubborn bastions of human collaborative knowledge. Fact-checking historical entries at midnight is my antidote to algorithmic cynicism.',
  },
  {
    number: 'ESSAY 04',
    date: 'FEBRUARY 2026',
    title: 'LIVING IN THE GRID: HOW NIGERIAN CONSTRAINTS BREED RELENTLESS ENGINEERING',
    readTime: '10 MIN READ',
    topic: 'ENGINEERING & RESILIENCE',
    link: 'https://substack.com', // TODO: Replace with your actual Substack essay URL
    excerpt:
      'When power cuts and bandwidth drops are weekly norms, you stop building bloated 15MB client bundles. You learn to write lean, resilient web software that works on a 3G phone in an Abuja heatwave.',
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
    <section id="journal" className="journal-section" aria-label="Journal and Essays">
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

          <div className="section-head" style={{ marginTop: '24px', marginBottom: '16px' }}>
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
              href="https://substack.com" // TODO: Replace with your Substack publication URL (e.g. https://andyashua.substack.com)
              target="_blank"
              rel="noopener noreferrer"
              className="btn-solid font-mono"
            >
              SUBSCRIBE ON SUBSTACK [TODO URL] <FaExternalLinkAlt className="icon-right" />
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
