import React, { useState, useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import Sticker from './Sticker';

// Animated Counter Component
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
    const duration = 1600; // ms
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
    <div ref={ref} className="stat-card font-mono">
      <div className="stat-number font-display">
        {prefix}
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
};

// Timeline item definitions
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

// Skill chips categories
const SKILL_GROUPS = [
  {
    category: 'CORE ENGINEERING',
    skills: ['TypeScript', 'JavaScript (ESNext)', 'React 19', 'Next.js 14 / App Router', 'HTML5 Semantic', 'Modern CSS / Flexbox / Grid'],
  },
  {
    category: 'BACKEND & PERSISTENCE',
    skills: ['Node.js', 'PostgreSQL', 'Supabase', 'RESTful APIs', 'Redis / Upstash', 'Netlify Functions'],
  },
  {
    category: 'UI, MOTION & DESIGN',
    skills: ['Tailwind CSS', 'Framer Motion', 'Lenis Smooth Scroll', 'Design Systems', 'Micro-interactions', 'Accessibility (a11y)'],
  },
  {
    category: 'WORKFLOW & MINDSET',
    skills: ['Git & GitHub', 'Solo Founder Shipping', 'Wikipedia Editorial Protocol', 'Substack Longform', 'Zero Corporate Fluff'],
  },
];

const About = () => {
  return (
    <section id="about" className="about-section" data-theme="purple" aria-label="About Andrew Yashua">
      <div className="container">
        {/* Section Header */}
        <div className="section-head" style={{ position: 'relative' }}>
          <div className="section-head-sticker-slot">
            <Sticker id="cutout-05" size="sm" rotation={-6} shadowColor="purple" />
          </div>
          <div className="section-meta font-mono">
            <span className="section-num">[02]</span>
            <span className="section-tag">{'STORY // CV // CAPABILITIES'}</span>
          </div>
          <h2 className="section-heading font-display">
            ABOUT <span className="accent-word">ME</span>
          </h2>
          <p className="section-desc">
            Self-taught solo developer and founder in Abuja. Obsessed with software that actually ships, works without excuses, and solves real human friction.
          </p>
        </div>

        {/* Wide fresco banner with Ken Burns zoom */}
        <div className="about-banner-wrap">
          <picture>
            <source srcSet="/images/banner-creation-wide.webp" type="image/webp" />
            <img
              src="/images/banner-creation-wide.jpg"
              alt="Human and machine — the Creation of Adam reimagined with technology"
              className="about-banner-img"
              loading="lazy"
            />
          </picture>
          <p className="about-banner-caption font-mono">
            <span className="text-accent">HUMAN + MACHINE.</span> I BUILD WITH BOTH.
          </p>
        </div>

        {/* Narrative & Photo Grid */}
        <div className="about-narrative-grid">
          <div className="about-story-col">
            <div className="about-manifesto">
              <h3 className="manifesto-title font-display">
                I DON'T BUILD FOR CORPORATE COMMITTEE APPROVAL. I BUILD FOR USERS.
              </h3>
              <p className="about-p">
                I’m Andrew Yashua, a solo founder and software developer based in Abuja, Nigeria. I came into software through design—irritated by apps that look sleek in Figma but choke in real network conditions and fail the people using them.
              </p>
              <p className="about-p">
                I taught myself to code through relentless building, algorithmic problem solving, and shipping complete apps. Today, I build full-stack web platforms: from anonymous campus networks handling confidential student dialogue, to bulletproof e-commerce checkout flows, to AI toolkits for Wikipedia contributors.
              </p>
              <p className="about-p">
                Outside the IDE, I write philosophical essays on Substack (exploring reality, agency, and time), edit and fact-check African history articles on Wikipedia, and tinker with mechanical ideas. I work fast, keep communication razor-sharp, and ship early.
              </p>
            </div>

            {/* Live Stats Row with Count-ups */}
            <div className="stats-grid">
              <AnimatedStat endValue={14} label="PRODUCTION BUILDS" suffix="+" />
              <AnimatedStat endValue={1450} label="WIKIPEDIA EDITS" suffix="+" />
              <AnimatedStat endValue={99} label="PERFORMANCE SCORE" suffix="%" />
              <AnimatedStat endValue={2500} label="HOURS SOLO CODING" suffix="+" />
            </div>
          </div>

          {/* Portraits column: owl motif & secondary cutout */}
          <div className="about-photo-col" style={{ position: 'relative' }}>
            <div className="about-sticker-floating mobile-hide-sticker" aria-hidden="true">
              <Sticker id="cutout-04" size="md" rotation={6} shadowColor="purple" float={4} />
            </div>
            {/* Primary Owl Portrait */}
            <div className="about-cutout-card">
              <div className="cutout-frame-border">
                <picture>
                  <source srcSet="/images/about-portrait-owl.webp" type="image/webp" />
                  <img
                    src="/images/about-portrait-owl.jpg"
                    alt="Andrew Yashua — sepia portrait with ghostly owl motif"
                    className="about-cutout-img"
                    loading="lazy"
                  />
                </picture>
                <div className="frame-corner top-left" />
                <div className="frame-corner top-right" />
                <div className="frame-corner bottom-left" />
                <div className="frame-corner bottom-right" />
                <span className="frame-indicator font-mono">FIG. 02 // NIGHT WATCH [OWL MOTIF]</span>
              </div>
              <p className="cutout-caption font-mono">
                <span>[CAPTION]:</span> The owl doesn't sleep when production systems are live in Abuja. {/* TODO: Replace with your own witty caption */}
              </p>
            </div>

            {/* Secondary Cutout Photo */}
            <div className="about-cutout-card secondary">
              <div className="cutout-frame-border">
                <picture>
                  <source srcSet="/images/portrait-cutout.webp" type="image/webp" />
                  <img
                    src="/images/portrait-cutout.png"
                    alt="Andrew Yashua — cutout portrait, hands over face"
                    className="about-cutout-img"
                    loading="lazy"
                  />
                </picture>
                <div className="frame-corner top-left" />
                <div className="frame-corner top-right" />
                <div className="frame-corner bottom-left" />
                <div className="frame-corner bottom-right" />
                <span className="frame-indicator font-mono">FIG. 03 // THE MYSTERY</span>
              </div>
              <p className="cutout-caption font-mono">
                <span>[CAPTION]:</span> No face reveal. Just the work. {/* TODO: Replace with your own witty caption */}
              </p>
            </div>

            <div className="about-quick-facts font-mono">
              <div className="quick-fact-item">
                <span className="fact-label">LOCATION:</span>
                <span className="fact-val">ABUJA, NIGERIA [WAT]</span>
              </div>
              <div className="quick-fact-item">
                <span className="fact-label">EDUCATION:</span>
                <span className="fact-val">SELF-TAUGHT + FCC CERTIFIED</span>
              </div>
              <div className="quick-fact-item">
                <span className="fact-label">COMMISSION STATUS:</span>
                <span className="fact-val text-accent">AVAILABLE FOR SELECT WORK</span>
              </div>
            </div>
          </div>
        </div>

        {/* ==============================================================
            VERTICAL TIMELINE (Draws its line on scroll)
            ============================================================== */}
        <div className="timeline-block">
          <div className="section-head mini">
            <div className="section-meta font-mono">
              <span className="section-num">[02.B]</span>
              <span className="section-tag">{'CHRONOLOGY // TRACK RECORD'}</span>
            </div>
            <h3 className="section-heading-sm font-display">
              WORK &amp; <span className="accent-word">JOURNEY</span>
            </h3>
          </div>

          <div className="vertical-timeline-wrapper">
            <div className="timeline-stem-line" aria-hidden="true" />

            <div className="timeline-items-list">
              {TIMELINE_DATA.map((item, index) => (
                <div key={item.title} className="timeline-row">
                  <div className="timeline-node font-mono">
                    <span className="node-marker" />
                    <span className="node-year">{item.year}</span>
                  </div>

                  <div className="timeline-content-card">
                    <span className="timeline-org font-mono">{item.org}</span>
                    <h4 className="timeline-role font-display">{item.title}</h4>
                    <p className="timeline-body">{item.desc}</p>

                    <div className="timeline-tags font-mono">
                      {item.tags.map((t) => (
                        <span key={t} className="tech-chip-sm">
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

        {/* ==============================================================
            SKILLS CHIPS WITH HOVER STATES
            ============================================================== */}
        <div className="skills-block">
          <div className="section-head mini">
            <div className="section-meta font-mono">
              <span className="section-num">[02.C]</span>
              <span className="section-tag">ENGINEERING ARSENAL</span>
            </div>
            <h3 className="section-heading-sm font-display">
              TECHNICAL <span className="accent-word">TOOLBOX</span>
            </h3>
          </div>

          <div className="skills-groups-grid">
            {SKILL_GROUPS.map((group) => (
              <div key={group.category} className="skill-group-box">
                <h4 className="group-category font-mono">{group.category}</h4>
                <div className="chips-container font-mono">
                  {group.skills.map((skill) => (
                    <span key={skill} className="arsenal-chip">
                      {skill}
                    </span>
                  ))}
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
