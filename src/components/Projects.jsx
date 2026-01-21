import React, { useState, useRef, useCallback } from "react";
import "./projects.css";

/* =======================
   PROJECT DATA
======================= */
const projectData = [
  {
    title: "25 + 5 Clock",
    desc: "A clean Pomodoro clock with 25-minute work sessions, 5-minute breaks, adjustable times, and a session counter.",
    link: "https://codepen.io/Andrew-Yashua/pen/WbbyWLX",
    embed: "https://codepen.io/Andrew-Yashua/embed/WbbyWLX?default-tab=result"
  },
  {
    title: "Markdown Previewer",
    desc: "A minimalist single-page tool that converts Markdown to formatted HTML in real time.",
    link: "https://codepen.io/Andrew-Yashua/pen/vEYzwjP",
    embed: "https://codepen.io/Andrew-Yashua/embed/vEYzwjP?default-tab=result"
  },
  {
    title: "JavaScript Calculator",
    desc: "A responsive calculator for basic arithmetic, showcasing DOM manipulation in a sleek design.",
    link: "https://codepen.io/Andrew-Yashua/pen/qEBwbOo",
    embed: "https://codepen.io/Andrew-Yashua/embed/qEBwbOo?default-tab=result"
  },
  {
    title: "Random Quote Machine",
    desc: "A simple app that pulls quotes from a local array and lets you tweet your favorites.",
    link: "https://codepen.io/Andrew-Yashua/pen/RNwYYJM",
    embed: "https://codepen.io/Andrew-Yashua/embed/RNwYYJM?default-tab=result"
  },
  {
    title: "Drum Machine",
    desc: "An interactive app using the Web Audio API with clickable pads and keyboard controls.",
    link: "https://codepen.io/Andrew-Yashua/pen/EaxdvKY",
    embed: "https://codepen.io/Andrew-Yashua/embed/EaxdvKY?default-tab=result"
  },
  {
    title: "Survey Form",
    desc: "A responsive project with semantic HTML and an intuitive layout for collecting user data.",
    link: "https://codepen.io/Andrew-Yashua/pen/yyYvzEL",
    embed: "https://codepen.io/Andrew-Yashua/embed/yyYvzEL?default-tab=result"
  },
  {
    title: "Telephone Number Validator",
    desc: "A tool using RegEx to validate Nigerian phone numbers with instant, clear feedback.",
    link: "https://codepen.io/Andrew-Yashua/pen/jOgdmbj",
    embed: "https://codepen.io/Andrew-Yashua/embed/jOgdmbj?default-tab=result"
  }
];

/* =======================
   COMPONENT
======================= */
const Projects = () => {
  const [active, setActive] = useState(0);
  const touchStartX = useRef(0);

  const handleNext = () =>
    setActive((prev) => (prev + 1) % projectData.length);

  const handlePrev = () =>
    setActive((prev) =>
      prev === 0 ? projectData.length - 1 : prev - 1
    );

  /* ===== Swipe (Mobile) ===== */
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta > 60) handlePrev();
    if (delta < -60) handleNext();
  };

  /* ===== 3D Positioning ===== */
  const getStyles = useCallback(
    (index) => {
      const position = index - active;
      const abs = Math.abs(position);

      return {
        transform: `
          translateX(${position * 220}px)
          scale(${1 - abs * 0.12})
          rotateY(${position * -6}deg)
        `,
        opacity: abs > 2 ? 0 : 1 - abs * 0.3,
        zIndex: 10 - abs,
        pointerEvents: abs <= 1 ? "auto" : "none",
      };
    },
    [active]
  );

  return (
    <section id="projects" className="section projects-section">
      <h2 className="section-title">My Projects</h2>

      <div
        className="projects-carousel"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {projectData.map((project, index) => (
          <div
            key={index}
            className={`project-card ${
              index === active ? "active" : ""
            }`}
            style={getStyles(index)}
            aria-hidden={index !== active}
          >
            {/* TITLE PREVIEW */}
            <div className="project-preview">
              <h3 className="preview-title">{project.title}</h3>
              <p className="preview-sub">{project.desc}</p>

              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="preview-link"
              >
                View Project →
              </a>
            </div>
          </div>
        ))}

        {/* NAV BUTTONS */}
        <button
          className="nav-btn prev"
          onClick={handlePrev}
          aria-label="Previous project"
        >
          ‹
        </button>

        <button
          className="nav-btn next"
          onClick={handleNext}
          aria-label="Next project"
        >
          ›
        </button>
      </div>
    </section>
  );
};

export default Projects;
