import React from 'react';
import TornPaper from './TornPaper';
import Sticker from './Sticker';
import { SquiggleUnderline } from './Doodles';
import { andyPad } from '../andy';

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
      <div className="comic-section-header" {...andyPad()}>
        <span className="cap">Issue #04</span>
        <h2 className="comic-section-title font-comic">THE JOURNAL</h2>
        <SquiggleUnderline color="var(--accent)" className="comic-journal-squiggle" />
        <span className="cap comic-journal-header-right">
          Andrew's Journal / Reality &amp; Time
        </span>
        {/* Journal Thought Cutout Sticker (Cutout-07, 220px tall) */}
        <div className="comic-journal-header-sticker-wrap" aria-hidden="true">
          <Sticker placement="journal-heading" />
        </div>
      </div>

      {/* 3-Column Paper Cards Grid */}
      <div className="comic-journal-grid">
        {ESSAYS.map((essay, idx) => (
          <TornPaper
            key={essay.title}
            seed={`journal-card-${idx}`}
            sides={['top', 'right', 'bottom', 'left']}
            amplitude={6}
            tape={true}
            tapeCorner={idx % 2 === 0 ? 'top-right' : 'top-left'}
            className={`comic-journal-card ${essay.bg}`}
            style={{ transform: `rotate(${essay.rot})` }}
            {...andyPad({ act: idx === 0 ? 'write' : '' })}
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
          </TornPaper>
        ))}
      </div>
    </section>
  );
};

export default Journal;
