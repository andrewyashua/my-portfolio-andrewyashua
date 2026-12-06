import React, { useState, useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import TornPaper from './TornPaper';
import Sticker from './Sticker';
import { SquiggleUnderline, DoodleArrow, DoodleStar } from './Doodles';
import { useVisitor } from '../context/VisitorContext';
import { andyPad } from '../andy';

// Animated Counter Component with comic styling
const AnimatedStat = ({ endValue, label, suffix = '', prefix = '' }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')?.matches
      : false;
    if (prefersReducedMotion) {
      setCount(endValue);
      return;
    }

    let start = 0;
    const duration = 1600;
    const stepTime = 25;
    const steps = duration / stepTime;
    const increment = endValue / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= endValue) {
        setCount(endValue);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, endValue]);

  return (
    <div ref={ref} className="comic-stat-card">
      <div className="comic-stat-num font-comic">
        {prefix}
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className="comic-stat-label font-mono">{label}</div>
    </div>
  );
};

const TIMELINE_DATA = [
  {
    year: '2026 — NOW',
    title: 'FOUNDER & SOLO ENGINEER',
    org: 'Camply & Independent Lab',
    desc: 'Bootstrapping Camply (anonymous campus social ecosystem) while engineering full-stack web products, AI citation tools (WikiScribe), and high-conversion e-commerce engines.',
    tags: ['Next.js 14', 'TypeScript', 'Supabase', 'Redis', 'Abuja, NG'],
  },
  {
    year: '2025 — 2026',
    title: 'FRONT-END & ARCHITECTURE DEVELOPER',
    org: 'Client Contracts & Web Applications',
    desc: 'Shipped high-performance React and Next.js interfaces with pixel-precision typography, zero layout shifts, and mobile-first responsiveness for startups and brands.',
    tags: ['React', 'Tailwind', 'REST APIs', 'Node.js', 'PostgreSQL'],
  },
  {
    year: '2024 — 2025',
    title: 'SELF-DIRECTED MASTERY & CERTIFICATION',
    org: 'FreeCodeCamp & Open Source Contributor',
    desc: 'Earned certifications in Front-End Libraries, JavaScript Algorithms & Data Structures, and Responsive Web Design. Built 10+ open-source tools and calculators.',
    tags: ['Algorithms', 'Data Structures', 'Git', 'FreeCodeCamp'],
  },
  {
    year: '2024',
    title: 'DESIGN ROOTS & WIKIPEDIA EDITOR',
    org: 'Wikipedia & Autonomous Learning',
    desc: 'Began writing philosophical essays on time and reality, became an active Wikipedia editor reviewing citations, and started writing code to turn visual ideas into living software.',
    tags: ['UI Design', 'Essays', 'Wikipedia Contributor', 'Logic'],
  },
];

const SKILL_GROUPS = [
  {
    category: 'CORE ENGINEERING',
    skills: ['TypeScript', 'JavaScript (ESNext)', 'React 19', 'Next.js 14', 'HTML5 Semantic', 'CSS Grid / Flexbox'],
  },
  {
    category: 'BACKEND & PERSISTENCE',
    skills: ['Node.js', 'PostgreSQL', 'Supabase', 'RESTful APIs', 'Redis / Upstash', 'Netlify Functions'],
  },
  {
    category: 'UI, MOTION & DESIGN',
    skills: ['Tailwind CSS', 'Framer Motion', 'Lenis Smooth Scroll', 'Design Systems', 'Accessibility (a11y)'],
  },
  {
    category: 'WORKFLOW & MINDSET',
    skills: ['Git & GitHub', 'Solo Founder Shipping', 'Wikipedia Editorial Protocol', 'Substack Longform', 'Zero Corporate Fluff'],
  },
];

const About = () => {
  const { hasName, displayName } = useVisitor();
  const isLongName = hasName && displayName.length > 10;

  return (
    <section id="about" className="comic-about-section" data-theme="about">
      {/* Header: Issue #03 ORIGIN STORY */}
      <div className="comic-section-header" {...andyPad()}>
        <span className="cap">Issue #03</span>
        <h2 className="comic-section-title font-comic">ORIGIN STORY</h2>
        <SquiggleUnderline color="var(--accent)" className="comic-about-squiggle" />
      </div>

      {/* Main Reference Layout: Owl portrait (left) + Fresco banner & 4 caption boxes (right) */}
      <div className="comic-about-grid">
        {/* Left Column: Owl Portrait (Torn Photo Print with White Rim) */}
        <TornPaper
          seed="about-owl-photo"
          isPhoto={true}
          tape={true}
          tapeCorner="top-left"
          className="comic-about-owl-panel"
          {...andyPad({ act: 'draw' })}
        >
          <picture>
            <source srcSet="/images/about-portrait-owl.webp" type="image/webp" />
            <img
              src="/images/about-portrait-owl.jpg"
              alt="Sepia portrait of Andy with a ghostly owl behind his shoulder"
              className="comic-about-owl-img"
              data-no-cover="true"
              loading="lazy"
            />
          </picture>
          <span className="cap comic-about-owl-cap">The owl watches</span>
        </TornPaper>

        {/* Right Column: Fresco Banner + 4 Caption Boxes */}
        <div className="comic-about-right-col">
          {/* Top Fresco Banner (Torn Photo Print) */}
          <TornPaper
            seed="about-fresco-photo"
            isPhoto={true}
            tape={true}
            tapeCorner="top-right"
            className="comic-about-fresco-panel"
          >
            <picture>
              <source srcSet="/images/banner-creation-wide.webp" type="image/webp" />
              <img
                src="/images/banner-creation-wide.jpg"
                alt="A fresco in the style of the Creation of Adam, with a Black man reaching toward a robot figure"
                className="comic-about-fresco-img"
                data-no-cover="true"
                loading="lazy"
              />
            </picture>
            <span className="comic-about-fresco-banner font-comic">
              Human + machine. I build with both.
            </span>
          </TornPaper>

          {/* 4 Comic Caption Boxes (Torn Paper Boxes) */}
          <div className="comic-about-boxes-grid font-mono">
            <TornPaper seed="about-box-1" amplitude={5} className="comic-about-box paper" {...andyPad()}>
              Self-taught solo developer and founder.
            </TornPaper>
            <TornPaper seed="about-box-2" amplitude={5} className="comic-about-box yellow">
              Based in Abuja, Nigeria.
            </TornPaper>
            <TornPaper seed="about-box-3" amplitude={5} className="comic-about-box yellow" {...andyPad()}>
              Design background. Builder's brain.
            </TornPaper>
            <TornPaper seed="about-box-4" amplitude={5} className="comic-about-box paper">
              Wikipedia editor. Essay writer.
            </TornPaper>
          </div>
        </div>

        {/* Standing Hands-Over-Face Cutout Sticker (260px tall) + Attached Speech Bubble */}
        <div className="comic-about-sticker-group">
          <Sticker
            placement="about-hands-over-face"
            className="comic-about-sticker"
          />
          <div className={`bubble comic-about-bubble boiling-line ${isLongName ? 'bubble-long-name' : ''}`} aria-hidden="true">
            <span>
              {hasName ? (
                <>
                  <span className="visitor-name-upper">{displayName}</span>, YES, THE FACE STAYS COVERED.
                </>
              ) : (
                'yes, the face stays covered.'
              )}
            </span>
            <div className="tail comic-about-tail" />
          </div>
        </div>
      </div>

      {/* Extended CV, Capabilities & Timeline Content */}
      <div className="comic-about-extended-content">
        {/* Animated Live Stats */}
        <div className="comic-stats-grid" {...andyPad()}>
          <AnimatedStat endValue={14} label="PRODUCTION BUILDS" suffix="+" />
          <AnimatedStat endValue={1450} label="WIKIPEDIA EDITS" suffix="+" />
          <AnimatedStat endValue={99} label="LIGHTHOUSE SCORE" suffix="%" />
          <AnimatedStat endValue={2500} label="HOURS SOLO CODING" suffix="+" />
        </div>

        {/* Capabilities Grid */}
        <div className="comic-capabilities-wrap">
          <div className="comic-toolbox-header">
            <span className="cap">TOOLBOX // ARSENAL</span>
            <DoodleArrow color="var(--accent)" rotation={-12} className="comic-toolbox-arrow" />
            <DoodleStar color="var(--yellow)" size={26} />
          </div>
          <div className="comic-skills-grid">
            {SKILL_GROUPS.map((grp, idx) => {
              const tilts = ['-1deg', '0.9deg', '-0.7deg', '1.1deg'];
              return (
                <TornPaper
                  key={grp.category}
                  seed={`skill-${grp.category}`}
                  sides={['top', 'right', 'bottom', 'left']}
                  amplitude={5}
                  tape={idx === 0 || idx === 3}
                  tapeCorner={idx % 2 === 0 ? 'top-left' : 'top-right'}
                  className={`comic-skill-card ${idx % 2 === 1 ? 'is-yellow' : ''}`}
                  style={{ transform: `rotate(${tilts[idx % tilts.length]})` }}
                  {...(idx === 0 || idx === 2 ? andyPad() : {})}
                >
                  <div className="comic-skill-cat-row">
                    <span className="comic-skill-cat font-comic">{grp.category}</span>
                    <span className="comic-skill-count font-mono">[{grp.skills.length}]</span>
                  </div>
                  <div className="comic-skill-list font-mono">
                    {grp.skills.map((s) => (
                      <span key={s} className="comic-skill-tag">
                        {s}
                      </span>
                    ))}
                  </div>
                </TornPaper>
              );
            })}
          </div>
        </div>

        {/* Experience Timeline */}
        <div className="comic-timeline-wrap">
          <div className="comic-timeline-header-row">
            <span className="cap">CHRONOLOGY // LOG</span>
            {/* Timeline Standing Action Cutout Sticker (Cutout-05, 270px tall) */}
            <div className="comic-about-timeline-sticker-wrap" aria-hidden="true">
              <Sticker placement="about-timeline" />
            </div>
          </div>
          <div className="comic-timeline-list">
            {TIMELINE_DATA.map((item, idx) => (
              <div key={item.title} className="comic-timeline-item">
                <div className="comic-timeline-year font-head">{item.year}</div>
                <TornPaper seed={`timeline-${idx}`} sides={['top', 'bottom']} amplitude={4} className="comic-timeline-body" {...andyPad()}>
                  <h4 className="comic-timeline-title font-comic">{item.title}</h4>
                  <span className="comic-timeline-org font-mono">{item.org}</span>
                  <p className="comic-timeline-desc">{item.desc}</p>
                  <div className="comic-timeline-tags font-mono">
                    {item.tags.map((t) => (
                      <span key={t} className="comic-timeline-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                </TornPaper>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
