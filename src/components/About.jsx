import React, { useState, useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';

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
  return (
    <section id="about" className="comic-about-section" data-theme="about">
      {/* Header: Issue #03 ORIGIN STORY */}
      <div className="comic-section-header">
        <span className="cap">Issue #03</span>
        <h2 className="comic-section-title font-comic">ORIGIN STORY</h2>
      </div>

      {/* Main Reference Layout: Owl portrait (left) + Fresco banner & 4 caption boxes (right) */}
      <div className="comic-about-grid">
        {/* Left Column: Owl Portrait */}
        <div className="comic-about-owl-panel">
          <picture>
            <source srcSet="/images/about-portrait-owl.webp" type="image/webp" />
            <img
              src="/images/about-portrait-owl.jpg"
              alt="Sepia portrait of Andy with a ghostly owl behind his shoulder"
              className="comic-about-owl-img"
              loading="lazy"
            />
          </picture>
          <span className="cap comic-about-owl-cap">The owl watches</span>
        </div>

        {/* Right Column: Fresco Banner + 4 Caption Boxes */}
        <div className="comic-about-right-col">
          {/* Top Fresco Banner */}
          <div className="comic-about-fresco-panel">
            <picture>
              <source srcSet="/images/banner-creation-wide.webp" type="image/webp" />
              <img
                src="/images/banner-creation-wide.jpg"
                alt="A fresco in the style of the Creation of Adam, with a Black man reaching toward a robot figure"
                className="comic-about-fresco-img"
                loading="lazy"
              />
            </picture>
            <span className="comic-about-fresco-banner font-comic">
              Human + machine. I build with both.
            </span>
          </div>

          {/* 4 Comic Caption Boxes (Alternating Paper and Yellow) */}
          <div className="comic-about-boxes-grid font-mono">
            <div className="comic-about-box paper">Self-taught solo developer and founder.</div>
            <div className="comic-about-box yellow">Based in Abuja, Nigeria.</div>
            <div className="comic-about-box yellow">Design background. Builder's brain.</div>
            <div className="comic-about-box paper">Wikipedia editor. Essay writer.</div>
          </div>
        </div>

        {/* Real Cutout Sticker + Speech Bubble */}
        <img
          src="/images/portrait-cutout.png"
          alt="Andy cut out as a sticker, hands over his face"
          className="die-cut-sticker comic-about-sticker"
        />
        <div className="bubble comic-about-bubble">
          yes, the face stays covered.
          <div className="tail comic-about-tail" />
        </div>
      </div>

      {/* Extended CV, Capabilities & Timeline Content */}
      <div className="comic-about-extended-content">
        {/* Animated Live Stats */}
        <div className="comic-stats-grid">
          <AnimatedStat endValue={14} label="PRODUCTION BUILDS" suffix="+" />
          <AnimatedStat endValue={1450} label="WIKIPEDIA EDITS" suffix="+" />
          <AnimatedStat endValue={99} label="LIGHTHOUSE SCORE" suffix="%" />
          <AnimatedStat endValue={2500} label="HOURS SOLO CODING" suffix="+" />
        </div>

        {/* Capabilities Grid */}
        <div className="comic-capabilities-wrap">
          <span className="cap">TOOLBOX // ARSENAL</span>
          <div className="comic-skills-grid">
            {SKILL_GROUPS.map((grp) => (
              <div key={grp.category} className="comic-skill-card">
                <span className="comic-skill-cat font-mono">{grp.category}</span>
                <div className="comic-skill-list font-mono">
                  {grp.skills.map((s) => (
                    <span key={s} className="comic-skill-tag">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Experience Timeline */}
        <div className="comic-timeline-wrap">
          <span className="cap">CHRONOLOGY // LOG</span>
          <div className="comic-timeline-list">
            {TIMELINE_DATA.map((item, idx) => (
              <div key={item.title} className="comic-timeline-item">
                <div className="comic-timeline-year font-head">{item.year}</div>
                <div className="comic-timeline-body">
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
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
