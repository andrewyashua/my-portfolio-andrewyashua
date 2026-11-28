import React, { useState, useEffect, useRef } from 'react';
import { FaExternalLinkAlt, FaGithub, FaTimes } from 'react-icons/fa';
import TornPaper from './TornPaper';
import Sticker from './Sticker';
import { SquiggleUnderline } from './Doodles';
import { useVisitor } from '../context/VisitorContext';

/* =========================================================================
   1. PRIMARY SHOWCASE PROJECTS (CASES #01 - #04)
   ========================================================================= */
const REEL_PROJECTS = [
  {
    id: 'camply',
    number: '01',
    caseNum: 'Case #01',
    title: 'CAMPLY',
    role: 'FOUNDER & LEAD ENGINEER',
    outcome: 'An anonymous-first social platform for Nigerian university students.',
    tags: ['Next.js 14', 'TypeScript', 'Supabase', 'Tailwind', 'Redis'],
    link: 'https://camply.app',
    github: 'https://github.com/andrewyashua',
    screenshot: '/images/project-camply.jpg',
    screenshotWebp: '/images/project-camply.webp',
    tabs: {
      brief:
        'Nigerian university students lacked a safe, localized space to discuss campus reality, share confidential academic intel, and access mentorship without administrative surveillance or social stigma.',
      built:
        'Built a full-stack Next.js and PWA application with anonymous cryptographic student badges, ephemeral campus feeds powered by Upstash Redis, and a dual-mode "Campus Hub" for verified academic resources.',
      result:
        'Sub-100ms feed delivery across Lagos & Abuja campuses, anonymous peer-led Q&A channels, and a scalable architecture handling peak exam surges.',
    },
    demoCaption: '[TODO: Replace with 15s MP4 screen-recording of Camply app feed]',
    colSpan: 'span-7',
    rotation: '-0.6deg',
    burst: { text: 'BAM!', position: { right: '-36px', top: '-40px' }, rot: '12deg', size: '130px', fontSize: '30px' },
  },
  {
    id: 'rampant',
    number: '02',
    caseNum: 'Case #02',
    title: 'RAMPANT',
    role: 'FULL-STACK DEVELOPER & UI DESIGNER',
    outcome: 'My clothing brand, growing from a front-end into a full online store.',
    tags: ['React', 'Node.js', 'Stripe / Paystack', 'Tailwind', 'PostgreSQL'],
    link: 'https://github.com/andrewyashua',
    github: 'https://github.com/andrewyashua',
    screenshot: '/images/project-rampant.jpg',
    screenshotWebp: '/images/project-rampant.webp',
    tabs: {
      brief:
        'An indie streetwear clothing label needed an unapologetic, high-contrast digital flagship store capable of high-traffic drop surges without cart abandonment.',
      built:
        'Engineered a headless catalog and custom checkout flow with persistent local cart state, instant inventory subtraction, and frictionless payment gateway webhooks.',
      result:
        '99/100 Lighthouse performance rating, sub-second drop loading, and 0% cart drop-off during promotional launches.',
    },
    demoCaption: '[TODO: Replace with live screenshot or screen-recording of RAMPANT checkout]',
    colSpan: 'span-5',
    rotation: '0.8deg',
  },
  {
    id: 'wikiscribe',
    number: '03',
    caseNum: 'Case #03',
    title: 'WIKISCRIBE',
    role: 'CREATOR & MAINTAINER',
    outcome: 'An AI-powered toolkit for editing and verifying Wikipedia articles.',
    tags: ['TypeScript', 'Python', 'Wikipedia API', 'LLM Agents', 'Vector DB'],
    link: 'https://github.com/andrewyashua',
    github: 'https://github.com/andrewyashua',
    screenshot: '/images/project-wikiscribe.jpg',
    screenshotWebp: '/images/project-wikiscribe.webp',
    tabs: {
      brief:
        'Active Wikipedia editors spend the majority of their time fact-checking dead links, verifying quotes against behind-the-paywall archives, and mitigating implicit bias.',
      built:
        'Crafted a toolkit that parses draft Wikipedia diffs, checks claims against open archival repositories (Wayback, CrossRef), and generates compliant citation tags.',
      result:
        'Over 500+ citations verified and standardized across African history and tech articles, cutting edit dispute resolution times in half.',
    },
    demoCaption: '[TODO: Replace with WikiScribe diff analyzer screenshot / demo]',
    colSpan: 'span-5',
    rotation: '0.6deg',
    burst: { text: 'POW!', position: { right: '-35px', top: '-40px' }, rot: '8deg', size: '120px', fontSize: '28px' },
  },
  {
    id: 'verifi',
    number: '04',
    caseNum: 'Case #04',
    title: 'VERIFI',
    role: 'SOLO ARCHITECT',
    outcome: 'A crowdsourced scam registry, so people can check before they pay.',
    tags: ['React', 'Next.js', 'PostgreSQL', 'Algolia Search', 'Security'],
    link: 'https://github.com/andrewyashua',
    github: 'https://github.com/andrewyashua',
    screenshot: '/images/project-verifi.jpg',
    screenshotWebp: '/images/project-verifi.webp',
    tabs: {
      brief:
        'Social media vendor scams and fraudulent transfer accounts plague emerging markets with virtually zero instant lookup registries for buyers before sending funds.',
      built:
        'Created an anti-fraud registry featuring fast multi-field lookup (phone, bank account number, Instagram handle), cryptographic report validation, and reputation scoring.',
      result:
        'Thousands of monthly searches saving buyers from fraudulent transactions, supported by a self-policing community moderation hierarchy.',
    },
    demoCaption: '[TODO: Replace with Verifi registry lookup screenshot / demo]',
    colSpan: 'span-7',
    rotation: '-0.5deg',
  },
];

/* =========================================================================
   2. THE PILE: ARCHIVE GRID & CODING EXPERIMENTS
   ========================================================================= */
const PILE_PROJECTS = [
  {
    title: '25 + 5 Clock',
    category: 'PRODUCTIVITY // AUDIO',
    desc: 'Customizable Pomodoro timer with interval chime alerts, cycle tracking, and keyboard hotkeys.',
    link: 'https://codepen.io/Andrew-Yashua/pen/WbbyWLX',
    image: '/pictures/25 +5 cover.png',
    tags: ['React', 'Web Audio', 'Hooks'],
  },
  {
    title: 'Markdown Previewer',
    category: 'DEVELOPER TOOLING',
    desc: 'Instant split-pane Markdown editor and HTML parser with GitHub flavored styling and syntax highlighting.',
    link: 'https://codepen.io/Andrew-Yashua/pen/vEYzwjP',
    image: '/pictures/Markdown Previewer cover.png',
    tags: ['React', 'Marked.js', 'Regex'],
  },
  {
    title: 'JavaScript Calculator',
    category: 'CORE LOGIC & UI',
    desc: 'Formula-logic calculator with precision floating point handling and continuous expression evaluation.',
    link: 'https://codepen.io/Andrew-Yashua/pen/qEBwbOo',
    image: '/pictures/JavaScript Calculator cover.png',
    tags: ['JavaScript', 'Math Logic', 'CSS Grid'],
  },
  {
    title: 'Drum Machine',
    category: 'AUDIO SYNTHESIS',
    desc: 'Studio drum pad with velocity simulation, custom audio sample banks, and physical key bindings.',
    link: 'https://codepen.io/Andrew-Yashua/pen/EaxdvKY',
    image: '/pictures/Drum Machine cover.png',
    tags: ['Web Audio API', 'React', 'Events'],
  },
  {
    title: 'Random Quote Machine',
    category: 'API & SOCIAL',
    desc: 'Quote discovery engine with automated color-palette shifts and one-click Twitter card export.',
    link: 'https://codepen.io/Andrew-Yashua/pen/RNwYYJM',
    image: '/pictures/Random Quote Machine cover.png',
    tags: ['React', 'Async API', 'CSS Transitions'],
  },
  {
    title: 'Telephone Validator',
    category: 'REGEX ENGINE',
    desc: 'High-speed Nigerian and international phone validator verifying telecom carriers and format compliance.',
    link: 'https://codepen.io/Andrew-Yashua/pen/jOgdmbj',
    image: '/pictures/Telephone Number Validator cover.png',
    tags: ['Regex', 'DOM Logic', 'Validation'],
  },
  {
    title: 'Survey Form Suite',
    category: 'ACCESSIBLE UI',
    desc: 'WCAG AAA compliant user survey system with custom accessible checkboxes, radios, and validation states.',
    link: 'https://codepen.io/Andrew-Yashua/pen/yyYvzEL',
    image: '/pictures/Survey Form cover.png',
    tags: ['Semantic HTML', 'CSS3', 'Accessibility'],
  },
];

// Helper to render individual Project Comic Card with interactive tabs
const ComicWorkCard = ({ project, index }) => {
  const [activeTab, setActiveTab] = useState('brief');
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <div className={`comic-work-card-outer ${project.colSpan}`}>
      <TornPaper
        seed={`work-card-${project.id}`}
        sides={['top', 'right', 'bottom', 'left']}
        amplitude={7}
        tape={true}
        tapeCorner={index % 2 === 0 ? 'top-right' : 'top-left'}
        className="comic-work-card"
        style={{ transform: `rotate(${project.rotation})` }}
      >
        {/* Burst Callout */}
        {project.burst && (
          <div
            className="burst pulse boiling-line"
            aria-hidden="true"
            style={{
              ...project.burst.position,
              width: project.burst.size,
              height: project.burst.size,
              transform: `rotate(${project.burst.rot})`,
            }}
          >
            <div className="burst-in" style={{ fontSize: project.burst.fontSize }}>
              {project.burst.text}
            </div>
          </div>
        )}

        {/* Card Header */}
        <div className="comic-work-card-header">
          <span className="cap">{project.caseNum}</span>
          <span className="comic-card-role font-mono">{project.role}</span>
        </div>

        {/* Visual / Screenshot Box with Halftone Dot Backdrop */}
        <div className="comic-card-img-wrap">
          <picture>
            <source srcSet={project.screenshotWebp} type="image/webp" />
            <img
              src={project.screenshot}
              alt={project.title}
              className="comic-card-img"
              loading="lazy"
            />
          </picture>
          {isDev && project.demoCaption && (
            <span className="comic-card-todo font-mono">{project.demoCaption}</span>
          )}
        </div>

        {/* Title & One-liner Outcome */}
        <h3 className="comic-card-title font-comic">{project.title}</h3>
        <p className="comic-card-outcome">{project.outcome}</p>

        {/* Tech Chips */}
        <div className="comic-card-tags">
          {project.tags.map((tag) => (
            <span key={tag} className="comic-tag-chip font-mono">
              {tag}
            </span>
          ))}
        </div>

        {/* Tabs: Brief // Built // Result */}
        <div className="comic-tabs-nav font-head">
          {['brief', 'built', 'result'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`comic-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="comic-tab-content font-mono">
          <p>{project.tabs[activeTab]}</p>
        </div>

        {/* Action Links */}
        <div className="comic-card-actions">
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="comic-read-link font-head"
          >
            Read the issue →
          </a>
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="comic-code-link font-head"
          >
            Source Code <FaGithub style={{ marginLeft: '4px' }} />
          </a>
        </div>
      </TornPaper>

      {/* Card corner stickers (Card 0 gets cutout-03, Card 1 RAMPANT gets cutout-06) */}
      {index === 0 && (
        <div className="comic-work-corner-sticker-1" aria-hidden="true">
          <Sticker placement="work-card-corner-1" />
        </div>
      )}
      {index === 1 && (
        <div className="comic-work-corner-sticker-2" aria-hidden="true">
          <Sticker placement="work-card-corner-2" />
        </div>
      )}
    </div>
  );
};

const Projects = () => {
  const { hasName, displayName } = useVisitor();
  const [selectedPileItem, setSelectedPileItem] = useState(null);
  const modalCloseBtnRef = useRef(null);

  // Handle ESC key for modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedPileItem) {
        setSelectedPileItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPileItem]);

  useEffect(() => {
    if (selectedPileItem && modalCloseBtnRef.current) {
      modalCloseBtnRef.current.focus();
    }
  }, [selectedPileItem]);

  return (
    <section id="work" className="comic-work-section" data-theme="work">
      {/* Header: Exact reference styling */}
      <div className="comic-section-header">
        <div className="comic-work-header-left">
          <span className="cap">
            {hasName ? (
              <>
                CASE FILES FOR <span className="visitor-name-upper">{displayName}</span>
              </>
            ) : (
              'Issue #02'
            )}
          </span>
          <div className="comic-work-title-sticker-row">
            <h2 className="comic-section-title font-comic">THE WORK</h2>
            {/* Work Heading Cutout Sticker (Cutout-02, 240px tall) standing beside title */}
            <div className="comic-work-header-sticker-wrap">
              <Sticker placement="work-heading" />
            </div>
          </div>
          <SquiggleUnderline color="var(--accent)" className="comic-work-squiggle" />
        </div>

        {/* Header Hand Stickers and ZAP Burst on the right */}
        <div className="comic-work-header-hands-group" aria-hidden="true">
          <img
            src="/images/hand-human.png"
            alt=""
            className="die-cut-sticker comic-work-header-hand-human"
          />
          <img
            src="/images/hand-robot.png"
            alt=""
            className="die-cut-sticker comic-work-header-hand-robot"
          />
          <div className="burst pulse comic-work-header-burst boiling-line">
            <div className="burst-in">ZAP!</div>
          </div>
        </div>
      </div>

      {/* Staggered Grid of 4 Core Projects */}
      <div className="comic-work-grid">
        {REEL_PROJECTS.map((project, idx) => (
          <ComicWorkCard key={project.id} project={project} index={idx} />
        ))}
      </div>

      {/* The Pile: Interactive Experiments Grid */}
      <div className="comic-pile-section">
        <div className="comic-pile-header">
          <span className="cap">Archive // Daily Builds</span>
          <h3 className="comic-pile-title font-comic">THE PILE</h3>
          <p className="comic-pile-desc">
            Interactive utility tools, algorithms, and web components built during certifications and daily coding labs. Click any card to inspect.
          </p>
        </div>

        <div className="comic-pile-grid">
          {PILE_PROJECTS.map((item) => (
            <TornPaper
              key={item.title}
              seed={`pile-${item.title}`}
              sides={['top', 'bottom']}
              amplitude={5}
              className="comic-pile-card"
              role="button"
              tabIndex={0}
              onClick={() => setSelectedPileItem(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedPileItem(item);
                }
              }}
            >
              <div className="comic-pile-card-img-wrap">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="comic-pile-card-img"
                />
                <div className="comic-pile-card-overlay font-mono">
                  <span>INSPECT [CLICK] →</span>
                </div>
              </div>
              <div className="comic-pile-card-info">
                <span className="comic-pile-cat font-mono">{item.category}</span>
                <h4 className="comic-pile-name font-comic">{item.title}</h4>
                <p className="comic-pile-summary">{item.desc}</p>
                <div className="comic-pile-tags font-mono">
                  {item.tags.map((t) => (
                    <span key={t} className="comic-pile-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </TornPaper>
          ))}
        </div>
      </div>

      {/* Pile Item Modal */}
      {selectedPileItem && (
        <div
          className="comic-modal-backdrop"
          onClick={() => setSelectedPileItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="comic-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              ref={modalCloseBtnRef}
              onClick={() => setSelectedPileItem(null)}
              className="comic-modal-close"
              aria-label="Close dialog"
            >
              <FaTimes />
            </button>
            <div className="comic-modal-header">
              <span className="cap">{selectedPileItem.category}</span>
              <h3 className="comic-modal-title font-comic">{selectedPileItem.title}</h3>
            </div>
            <div className="comic-modal-img-wrap">
              <img
                src={selectedPileItem.image}
                alt={selectedPileItem.title}
                className="comic-modal-img"
              />
            </div>
            <p className="comic-modal-desc">{selectedPileItem.desc}</p>
            <div className="comic-modal-footer">
              <a
                href={selectedPileItem.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn comic-modal-btn"
              >
                OPEN ON CODEPEN <FaExternalLinkAlt style={{ marginLeft: '8px' }} />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Projects;
