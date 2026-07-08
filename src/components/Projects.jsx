import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { FaExternalLinkAlt, FaCodepen, FaUserSecret, FaComments, FaUniversity } from 'react-icons/fa';
import './projects.css';

/* =======================
   PROJECT DATA
======================= */
const projectData = [
  {
    title: '25 + 5 Clock',
    desc: 'A clean Pomodoro clock with 25-minute work sessions, 5-minute breaks, adjustable times, and a session counter.',
    link: 'https://codepen.io/Andrew-Yashua/pen/WbbyWLX',
    image: '/pictures/25 +5 cover.png',
    tags: ['React', 'Hooks', 'Timers'],
  },
  {
    title: 'Markdown Previewer',
    desc: 'A minimalist single-page tool that converts Markdown to formatted HTML in real time.',
    link: 'https://codepen.io/Andrew-Yashua/pen/vEYzwjP',
    image: '/pictures/Markdown Previewer cover.png',
    tags: ['React', 'Marked.js', 'Live Preview'],
  },
  {
    title: 'JavaScript Calculator',
    desc: 'A responsive calculator for basic arithmetic, showcasing DOM manipulation in a sleek design.',
    link: 'https://codepen.io/Andrew-Yashua/pen/qEBwbOo',
    image: '/pictures/JavaScript Calculator cover.png',
    tags: ['JavaScript', 'Logic', 'UI'],
  },
  {
    title: 'Random Quote Machine',
    desc: 'A simple app that pulls quotes from a local array and lets you tweet your favorites.',
    link: 'https://codepen.io/Andrew-Yashua/pen/RNwYYJM',
    image: '/pictures/Random Quote Machine cover.png',
    tags: ['React', 'API Design', 'Share'],
  },
  {
    title: 'Drum Machine',
    desc: 'An interactive app using the Web Audio API with clickable pads and keyboard controls.',
    link: 'https://codepen.io/Andrew-Yashua/pen/EaxdvKY',
    image: '/pictures/Drum Machine cover.png',
    tags: ['Web Audio', 'Events', 'React'],
  },
  {
    title: 'Survey Form',
    desc: 'A responsive project with semantic HTML and an intuitive layout for collecting user data.',
    link: 'https://codepen.io/Andrew-Yashua/pen/yyYvzEL',
    image: '/pictures/Survey Form cover.png',
    tags: ['HTML5', 'CSS3', 'Forms'],
  },
  {
    title: 'Telephone Number Validator',
    desc: 'A tool using RegEx to validate Nigerian phone numbers with instant, clear feedback.',
    link: 'https://codepen.io/Andrew-Yashua/pen/jOgdmbj',
    image: '/pictures/Telephone Number Validator cover.png',
    tags: ['RegEx', 'Validation', 'JavaScript'],
  },
];

/* Featured spotlight — Camply, in its own brand colors (green on charcoal) */
const CAMPLY_STACK = ['Next.js 14', 'TypeScript', 'Tailwind', 'Supabase', 'Upstash Redis', 'Cloudinary'];

const FeaturedCamply = () => (
  <motion.article
    className="featured-camply"
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.6, ease: 'easeOut' }}
  >
    <div className="camply-glow" aria-hidden="true" />

    <div className="camply-head">
      <span className="camply-badge">
        <span className="camply-dot" /> Currently Building
      </span>
      <span className="camply-launch">Launching first in Abuja 🇳🇬</span>
    </div>

    <div className="camply-main">
      <div className="camply-info">
        <h3 className="camply-title">
          <span className="camply-owl" aria-hidden="true">🦉</span> Camply
        </h3>
        <p className="camply-tagline">
          The anonymous-first social platform for Nigerian university students —
          think Yik Yak meets a campus hub.
        </p>
        <p className="camply-desc">
          Post and vent anonymously, ask questions on Talk Pages where replies stay
          nameless — then switch to Campus Hub for study resources, mentorship, and
          events under your real identity.
        </p>

        <ul className="camply-features">
          <li><FaUserSecret /> Anonymous posts &amp; venting</li>
          <li><FaComments /> Talk Pages — nameless Q&amp;A</li>
          <li><FaUniversity /> Campus Hub — resources, mentorship &amp; events</li>
        </ul>

        <div className="camply-stack">
          {CAMPLY_STACK.map((tech) => (
            <span key={tech} className="camply-tech">{tech}</span>
          ))}
        </div>
      </div>

      <div className="camply-campuses">
        <span className="camply-campuses-label">First campuses</span>
        {['UNIABUJA', 'Baze', 'Nile', 'Veritas'].map((school) => (
          <span key={school} className="camply-campus">{school}</span>
        ))}
      </div>
    </div>
  </motion.article>
);

/* Card with a mouse-tracking spotlight glow */
const ProjectCard = ({ project, index }) => {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      ref={cardRef}
      className="project-card"
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.12, ease: 'easeOut' }}
    >
      <div className="project-media">
        <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
        <div className="project-media-overlay">
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="project-open"
            aria-label={`Open ${project.title} on CodePen`}
          >
            <FaExternalLinkAlt /> Open Project
          </a>
        </div>
      </div>

      <div className="project-body">
        <div className="project-head">
          <h3 className="project-title">{project.title}</h3>
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="project-pen-link"
            aria-label={`${project.title} on CodePen`}
          >
            <FaCodepen />
          </a>
        </div>
        <p className="project-desc">{project.desc}</p>
        <div className="project-tags">
          {project.tags.map((tag) => (
            <span key={tag} className="project-tag">{tag}</span>
          ))}
        </div>
      </div>
    </motion.article>
  );
};

const Projects = () => {
  return (
    <section id="projects" className="section projects-section">
      <div className="container">
        <span className="section-eyebrow">Portfolio</span>
        <h2 className="section-title">
          Things I've <span className="gradient-text">Built</span>
        </h2>
        <p className="section-sub">
          A selection of projects from my journey so far — each one taught me
          something new about the craft.
        </p>

        <FeaturedCamply />

        <div className="projects-grid">
          {projectData.map((project, index) => (
            <ProjectCard key={project.title} project={project} index={index} />
          ))}
        </div>

        <div className="projects-more">
          <a
            href="https://github.com/andrewyashua"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost"
          >
            See more on GitHub <FaExternalLinkAlt size={12} />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Projects;
