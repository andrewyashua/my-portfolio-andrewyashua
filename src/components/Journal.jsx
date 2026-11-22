import React from 'react';

const ESSAYS = [
  {
    number: 'ESSAY 01',
    date: 'JUNE 2026',
    title: 'REALITY & TIME — PART 3',
    subtitle: 'THE INFINITE PATHS',
    desc: 'On the lives we almost lived, the choices that quietly vanished, and the one path we call real.',
    link: 'https://notjustandy.substack.com/p/reality-and-time-part-3-the-infinite',
    bg: 'paper',
    rot: '-0.8deg',
  },
  {
    number: 'ESSAY 02',
    date: 'JUNE 2026',
    title: 'REALITY & TIME — PART 2',
    subtitle: 'YESTERDAY NO LONGER EXISTS',
    desc: 'On memory, impermanence, and the versions of yourself that time quietly takes away.',
    link: 'https://notjustandy.substack.com/p/reality-and-time-part-2-yesterday',
    bg: 'yellow',
    rot: '0.7deg',
  },
  {
    number: 'ESSAY 03',
    date: 'JUNE 2026',
    title: 'REALITY & TIME — PART 1',
    subtitle: 'THE TREE OF REALITY',
    desc: 'Why every small choice matters more than you think. Deterministic forks and agency.',
    link: 'https://notjustandy.substack.com/p/reality-and-time-part-1-the-tree',
    bg: 'paper',
    rot: '-0.5deg',
  },
];

const Journal = () => {
  return (
    <section id="journal" className="comic-journal-section" data-theme="journal">
      {/* Header matching reference mockup */}
      <div className="comic-section-header">
        <span className="cap">Issue #04</span>
        <h2 className="comic-section-title font-comic">THE JOURNAL</h2>
        <span className="cap comic-journal-header-right">
          Andrew's Journal / Reality &amp; Time
        </span>
      </div>

      {/* 3-Column Paper Cards Grid */}
      <div className="comic-journal-grid">
        {ESSAYS.map((essay) => (
          <article
            key={essay.title}
            className={`comic-journal-card ${essay.bg}`}
            style={{ transform: `rotate(${essay.rot})` }}
          >
            <span className="comic-journal-date font-mono">
              {essay.date} / {essay.number}
            </span>
            <h3 className="comic-journal-title font-comic">
              {essay.title}
              <span className="comic-journal-sub">{essay.subtitle}</span>
            </h3>
            <p className="comic-journal-desc">{essay.desc}</p>
            <a
              href={essay.link}
              target="_blank"
              rel="noopener noreferrer"
              className="comic-journal-link font-head"
            >
              Read on Substack →
            </a>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Journal;
