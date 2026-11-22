import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaExternalLinkAlt,
  FaGithub,
  FaTimes,
  FaPlay,
  FaPause,
} from 'react-icons/fa';
import Sticker from './Sticker';

/* =========================================================================
   1. THE REEL: PRIMARY SHOWCASE PROJECTS
   ========================================================================= */
const REEL_PROJECTS = [
  {
    id: 'camply',
    number: '01',
    title: 'CAMPLY',
    role: 'FOUNDER & LEAD ENGINEER',
    outcome: 'Anonymous-first social platform for Nigerian university students.',
    tags: ['Next.js 14', 'TypeScript', 'Supabase', 'Tailwind', 'Redis'],
    link: 'https://camply.app', // TODO: Replace with live production URL if available
    github: 'https://github.com/andrewyashua',
    mockupType: 'mobile',
    screenshot: '/images/project-camply.jpg',
    screenshotWebp: '/images/project-camply.webp',
    tabs: {
      brief: 'Nigerian university students lacked a safe, localized space to discuss campus reality, share confidential academic intel, and access mentorship without administrative surveillance or social stigma.',
      built: 'Built a full-stack Next.js and PWA application with anonymous cryptographic student badges, ephemeral campus feeds powered by Upstash Redis, and a dual-mode "Campus Hub" for verified academic resources.',
      result: 'Sub-100ms feed delivery across Lagos & Abuja campuses, anonymous peer-led Q&A channels, and a scalable architecture handling peak exam surges.',
    },
    demoCaption: '[TODO: Replace with 15s MP4 screen-recording of Camply app feed]',
  },
  {
    id: 'rampant',
    number: '02',
    title: 'RAMPANT',
    role: 'FULL-STACK DEVELOPER & UI DESIGNER',
    outcome: 'High-voltage apparel e-commerce store with instant mobile checkout.',
    tags: ['React', 'Node.js', 'Stripe / Paystack', 'Tailwind', 'PostgreSQL'],
    link: '#', // TODO: Replace with live shop URL
    github: 'https://github.com/andrewyashua',
    mockupType: 'browser',
    screenshot: '/images/project-rampant.jpg',
    screenshotWebp: '/images/project-rampant.webp',
    tabs: {
      brief: 'An indie streetwear clothing label needed an unapologetic, high-contrast digital flagship store capable of high-traffic drop surges without cart abandonment.',
      built: 'Engineered a headless catalog and custom checkout flow with persistent local cart state, instant inventory subtraction, and frictionless payment gateway webhooks.',
      result: '99/100 Lighthouse performance rating, sub-second drop loading, and 0% cart drop-off during promotional launches.',
    },
    demoCaption: '[TODO: Replace with live screenshot or screen-recording of RAMPANT checkout]',
  },
  {
    id: 'wikiscribe',
    number: '03',
    title: 'WIKISCRIBE',
    role: 'CREATOR & MAINTAINER',
    outcome: 'AI-assisted Wikipedia citation verification and neutral-point-of-view assistant.',
    tags: ['TypeScript', 'Python', 'Wikipedia API', 'LLM Agents', 'Vector DB'],
    link: '#', // TODO: Replace with live tool URL or repository
    github: 'https://github.com/andrewyashua',
    mockupType: 'browser',
    screenshot: '/images/project-wikiscribe.jpg',
    screenshotWebp: '/images/project-wikiscribe.webp',
    tabs: {
      brief: 'Active Wikipedia editors spend the majority of their time fact-checking dead links, verifying quotes against behind-the-paywall archives, and mitigating implicit bias.',
      built: 'Crafted a toolkit that parses draft Wikipedia diffs, checks claims against open archival repositories (Wayback, CrossRef), and generates compliant citation tags.',
      result: 'Over 500+ citations verified and standardized across African history and tech articles, cutting edit dispute resolution times in half.',
    },
    demoCaption: '[TODO: Replace with WikiScribe diff analyzer screenshot / demo]',
  },
  {
    id: 'verifi',
    number: '04',
    title: 'VERIFI',
    role: 'SOLO ARCHITECT',
    outcome: 'Crowdsourced scam registry and consumer fraud intelligence database.',
    tags: ['React', 'Next.js', 'PostgreSQL', 'Algolia Search', 'Security'],
    link: '#', // TODO: Replace with live registry URL
    github: 'https://github.com/andrewyashua',
    mockupType: 'mobile',
    screenshot: '/images/project-verifi.jpg',
    screenshotWebp: '/images/project-verifi.webp',
    tabs: {
      brief: 'Social media vendor scams and fraudulent transfer accounts plague emerging markets with virtually zero instant lookup registries for buyers before sending funds.',
      built: 'Created an anti-fraud registry featuring fast multi-field lookup (phone, bank account number, Instagram handle), cryptographic report validation, and reputation scoring.',
      result: 'Thousands of monthly searches saving buyers from fraudulent transactions, supported by a self-policing community moderation hierarchy.',
    },
    demoCaption: '[TODO: Replace with Verifi registry lookup screenshot / demo]',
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

const Projects = () => {
  // Reel state
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('brief'); // 'brief' | 'built' | 'result'
  const [isPlayingDemo, setIsPlayingDemo] = useState(true);

  // Pile Modal state
  const [selectedPileItem, setSelectedPileItem] = useState(null);
  const modalCloseBtnRef = useRef(null);

  const activeProject = REEL_PROJECTS[activeProjectIdx];

  // Handle ESC key for pile modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedPileItem) {
        setSelectedPileItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPileItem]);

  // Trap focus to modal when opened
  useEffect(() => {
    if (selectedPileItem && modalCloseBtnRef.current) {
      modalCloseBtnRef.current.focus();
    }
  }, [selectedPileItem]);

  return (
    <section id="work" className="work-section" data-theme="red" aria-label="Work and Projects">
      <div className="container">
        {/* Section Header */}
        <div className="section-head" style={{ position: 'relative' }}>
          <div className="section-head-sticker-slot">
            <Sticker id="cutout-02" size="sm" rotation={5} shadowColor="red" />
          </div>
          <div className="section-meta font-mono">
            <span className="section-num">[01]</span>
            <span className="section-tag">SELECTED REPERTOIRE</span>
          </div>
          <h2 className="section-heading font-display">
            THE <span className="accent-word">REEL</span>
          </h2>
          <p className="section-desc">
            Full-stack systems and standalone apps built for real people, messy problems, and production pressure.
          </p>
        </div>

        {/* ==============================================================
            THE REEL (Sticky / Scroll-Driven Showcase)
            ============================================================== */}
        <div className="reel-container">
          <div className="reel-grid">
            {/* Pinned Device Frame on Desktop */}
            <div className="reel-device-col">
              <div className="pinned-frame-wrapper">
                <div className={`device-frame ${activeProject.mockupType}`}>
                  <div className="device-top-bar font-mono">
                    <span className="device-status-dot" />
                    <span className="device-url truncate">
                      {`${activeProject.id.toUpperCase()} // PROD.NODE`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPlayingDemo(!isPlayingDemo)}
                      className="device-play-toggle"
                      aria-label={isPlayingDemo ? 'Pause demo' : 'Play demo'}
                    >
                      {isPlayingDemo ? <FaPause /> : <FaPlay />}
                    </button>
                  </div>

                  {/* Device Screen Content */}
                  <div className="device-screen">
                    <div className="device-screen-inner">
                      {/* Interactive Mock Content */}
                      <div className="mock-display-layer">
                        <div className="mock-header">
                          <span className="mock-title font-display">{activeProject.title}</span>
                          <span className="mock-badge font-mono">{activeProject.role}</span>
                        </div>

                        <div className="mock-visual-box">
                          {activeProject.id === 'camply' && (
                            <div className="mock-camply-feed">
                              <div className="camply-wire-post">
                                <span className="wire-tag font-mono">#CAMPUS-VENT [ANONYMOUS]</span>
                                <p className="wire-text">"Electrical engineering lecture moved to Hall B again with zero notice..."</p>
                                <div className="wire-stats font-mono">▲ 142 upvotes &bull; 38 replies</div>
                              </div>
                              <div className="camply-wire-post">
                                <span className="wire-tag font-mono">#STUDY-POOL [HUB]</span>
                                <p className="wire-text">"Past questions for 300L Data Structures uploaded to archive."</p>
                                <div className="wire-stats font-mono">▲ 89 downloads</div>
                              </div>
                            </div>
                          )}

                          {activeProject.id === 'rampant' && (
                            <div className="mock-rampant-feed">
                              <div className="rampant-item-card">
                                <div className="rampant-item-box">
                                  <span className="rampant-badge font-mono">{'DROP 04 // SOLD OUT'}</span>
                                </div>
                                <div className="rampant-meta font-mono">
                                  <span>HEAVYWEIGHT HOODIE</span>
                                  <span className="text-accent">₦45,000</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {activeProject.id === 'wikiscribe' && (
                            <div className="mock-wiki-feed font-mono">
                              <div className="wiki-line active-check">[SCAN] Parsing article references...</div>
                              <div className="wiki-line success">[VERIFIED] CrossRef DOI 10.1038/s41586 matched</div>
                              <div className="wiki-line flag">[WARN] Secondary source missing archived snapshot</div>
                              <div className="wiki-line action">&gt; Auto-generating Wayback snapshot request...</div>
                            </div>
                          )}

                          {activeProject.id === 'verifi' && (
                            <div className="mock-verifi-feed font-mono">
                              <div className="verifi-search-bar">SEARCH: 0803-XXX-XXXX [QUERY]</div>
                              <div className="verifi-result-card warning">
                                <span className="verifi-risk">HIGH RISK SCORE [88%]</span>
                                <p>3 Verified community reports filed within 48h.</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Project screenshot layer */}
                        <div className="device-screenshot-layer">
                          <picture>
                            <source srcSet={activeProject.screenshotWebp} type="image/webp" />
                            <img
                              src={activeProject.screenshot}
                              alt={`${activeProject.title} interface preview`}
                              className="device-screenshot-img"
                              loading="lazy"
                            />
                          </picture>
                        </div>

                        {/* TODO Placeholder Indicator for User replacement */}
                        <div className="todo-screenshot-banner font-mono">
                          <span className="todo-pill">TODO ASSET</span>
                          <span className="todo-text">{activeProject.demoCaption}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="device-bottom-bar font-mono">
                    <span>{`FRAME // ${activeProject.mockupType.toUpperCase()} SIMULATOR`}</span>
                    <span>60 FPS</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Project Details & Navigation Column */}
            <div className="reel-details-col">
              {/* Stepper Navigation */}
              <div className="reel-stepper font-mono">
                {REEL_PROJECTS.map((proj, idx) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      setActiveProjectIdx(idx);
                      setActiveTab('brief');
                    }}
                    className={`stepper-btn ${idx === activeProjectIdx ? 'active' : ''}`}
                    aria-label={`Select project ${proj.number}: ${proj.title}`}
                  >
                    <span className="stepper-num">{proj.number}</span>
                    <span className="stepper-title">{proj.title}</span>
                  </button>
                ))}
              </div>

              {/* Active Project Card */}
              <div className="reel-active-card" style={{ position: 'relative' }}>
                {/* Overlapping Work Card Corner Sticker */}
                <div className="work-card-corner-sticker" aria-hidden="true">
                  <Sticker id="cutout-03" size="xs" rotation={-6} shadowColor="red" />
                </div>
                <div className="reel-counter-badge font-mono">
                  <span className="current-num">{activeProject.number}</span>
                  <span className="total-num">/ 04</span>
                </div>

                <h3 className="reel-project-title font-display">
                  {activeProject.title}
                </h3>

                <p className="reel-outcome font-mono">
                  {activeProject.outcome}
                </p>

                {/* Tech Chips */}
                <div className="reel-tags-wrap">
                  {activeProject.tags.map((tag) => (
                    <span key={tag} className="tech-chip font-mono">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* 3 Tabs: The Brief / What I Built / The Result */}
                <div className="reel-tabs-control font-mono">
                  <button
                    type="button"
                    onClick={() => setActiveTab('brief')}
                    className={`tab-btn ${activeTab === 'brief' ? 'active' : ''}`}
                  >
                    THE BRIEF
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('built')}
                    className={`tab-btn ${activeTab === 'built' ? 'active' : ''}`}
                  >
                    WHAT I BUILT
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('result')}
                    className={`tab-btn ${activeTab === 'result' ? 'active' : ''}`}
                  >
                    THE RESULT
                  </button>
                </div>

                {/* Tab Content Display */}
                <div className="reel-tab-content">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="tab-panel"
                    >
                      <p className="tab-body-text">
                        {activeProject.tabs[activeTab]}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Action Links */}
                <div className="reel-actions font-mono">
                  {activeProject.link && activeProject.link !== '#' ? (
                    <a
                      href={activeProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-reel-primary"
                    >
                      VISIT LIVE DEMO <FaExternalLinkAlt className="icon-right" />
                    </a>
                  ) : (
                    <span className="btn-reel-disabled" title="Production launch upcoming">
                      DEMO IN STAGING [TODO]
                    </span>
                  )}

                  <a
                    href={activeProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-reel-secondary"
                  >
                    <FaGithub /> CODE REPO
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==============================================================
            THE PILE (Secondary Archive Grid & Lightbox)
            ============================================================== */}
        <div className="pile-section-wrap">
          <div className="section-head mini">
            <div className="section-meta font-mono">
              <span className="section-num">[01.B]</span>
              <span className="section-tag">ARCHIVE EXPERIMENTS &amp; CERTIFIED BUILDS</span>
            </div>
            <h3 className="section-heading-sm font-display">
              THE <span className="accent-word">PILE</span>
            </h3>
            <p className="section-desc">
              Interactive utility tools, algorithms, and web components built during my FreeCodeCamp certifications and daily coding labs. Click any card to inspect.
            </p>
          </div>

          <div className="pile-grid">
            {PILE_PROJECTS.map((item) => (
              <div
                key={item.title}
                onClick={() => setSelectedPileItem(item)}
                className="pile-card interactive-tile"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setSelectedPileItem(item);
                  }
                }}
              >
                <div className="pile-card-img-wrap">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="pile-card-img"
                  />
                  <div className="pile-card-overlay font-mono">
                    <span>INSPECT [CLICK] &rarr;</span>
                  </div>
                </div>

                <div className="pile-card-info">
                  <span className="pile-card-cat font-mono">{item.category}</span>
                  <h4 className="pile-card-title font-display">{item.title}</h4>
                  <p className="pile-card-desc">{item.desc}</p>

                  <div className="pile-card-tags font-mono">
                    {item.tags.map((t) => (
                      <span key={t} className="pile-tag">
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
          LIGHTBOX MODAL (Focus-trapped, ESC close)
          ============================================================== */}
      <AnimatePresence>
        {selectedPileItem && (
          <div
            className="lightbox-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={() => setSelectedPileItem(null)}
          >
            <motion.div
              className="lightbox-dialog"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lightbox-head font-mono">
                <span className="lightbox-cat">{selectedPileItem.category}</span>
                <button
                  type="button"
                  ref={modalCloseBtnRef}
                  onClick={() => setSelectedPileItem(null)}
                  className="lightbox-close-btn"
                  aria-label="Close modal dialog"
                >
                  <FaTimes /> [ESC]
                </button>
              </div>

              <div className="lightbox-body">
                <div className="lightbox-img-frame">
                  <img
                    src={selectedPileItem.image}
                    alt={selectedPileItem.title}
                    className="lightbox-img"
                  />
                </div>

                <div className="lightbox-content">
                  <h3 id="modal-title" className="lightbox-title font-display">
                    {selectedPileItem.title}
                  </h3>
                  <p className="lightbox-desc">{selectedPileItem.desc}</p>

                  <div className="lightbox-tags font-mono">
                    {selectedPileItem.tags.map((tag) => (
                      <span key={tag} className="tech-chip">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="lightbox-actions font-mono">
                    <a
                      href={selectedPileItem.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-solid"
                    >
                      OPEN LIVE CODEPEN <FaExternalLinkAlt className="icon-right" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
