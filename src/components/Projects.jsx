import React, { useState, useEffect } from 'react';

const projectData = [
  {
    title: "25 + 5 Clock",
    desc: "A clean Pomodoro clock with 25-minute work sessions.",
    url: "https://codepen.io/Andrew-Yashua/embed/WbbyWLX?default-tab=result",
    link: "https://codepen.io/Andrew-Yashua/pen/WbbyWLX"
  },
  {
    title: "Markdown Previewer",
    desc: "A minimalist single-page tool that converts Markdown to HTML.",
    url: "https://codepen.io/Andrew-Yashua/embed/vEYzwjP?default-tab=result",
    link: "https://codepen.io/Andrew-Yashua/pen/vEYzwjP"
  },
  {
    title: "JavaScript Calculator",
    desc: "A responsive calculator for basic arithmetic.",
    url: "https://codepen.io/Andrew-Yashua/embed/qEBwbOo?default-tab=result",
    link: "https://codepen.io/Andrew-Yashua/pen/qEBwbOo"
  },
  {
    title: "Random Quote Machine",
    desc: "A simple app that pulls quotes from a local array.",
    url: "https://codepen.io/Andrew-Yashua/embed/RNwYYJM?default-tab=result",
    link: "https://codepen.io/Andrew-Yashua/pen/RNwYYJM"
  },
  {
    title: "Drum Machine",
    desc: "An interactive app using the Web Audio API.",
    url: "https://codepen.io/Andrew-Yashua/embed/EaxdvKY?default-tab=result",
    link: "https://codepen.io/Andrew-Yashua/pen/EaxdvKY"
  },
  {
    title: "Survey Form",
    desc: "A responsive project with semantic HTML.",
    url: "https://codepen.io/Andrew-Yashua/embed/yyYvzEL?default-tab=result",
    link: "https://codepen.io/Andrew-Yashua/pen/yyYvzEL"
  },
  {
    title: "Telephone Validator",
    desc: "A tool using RegEx to validate Nigerian phone numbers.",
    url: "https://codepen.io/Andrew-Yashua/embed/jOgdmbj?default-tab=result",
    link: "https://codepen.io/Andrew-Yashua/pen/jOgdmbj"
  },
];

const Projects = () => {
  const [active, setActive] = useState(3);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    
    // Cleanup function: remove listener when component unmounts
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNext = () => setActive((prev) => (prev + 1) % projectData.length);
  const handlePrev = () => setActive((prev) => (prev - 1 + projectData.length) % projectData.length);

  const getStyles = (index) => {
    // Mobile view: single card stack
    if (windowWidth <= 768) {
      return {
        display: index === active ? 'block' : 'none',
        position: 'relative',
        transition: 'opacity 0.5s ease',
        zIndex: 1,
      };
    }

    let position = index - active;
    const length = projectData.length;

    // Calculate shortest distance for circular rotation
    if (position > length / 2) position -= length;
    else if (position < -length / 2) position += length;

    const absPosition = Math.abs(position);

    return {
      // Moves cards horizontally, scales them down, and rotates them based on distance from center
      transform: `translateX(${position * 180}px) scale(${1 - absPosition * 0.15}) rotateY(${position * -8}deg)`,
      zIndex: 10 - absPosition,
      filter: absPosition > 0 ? `blur(${absPosition * 1.5}px)` : 'none',
      opacity: absPosition > 2 ? 0 : 1 - absPosition * 0.3,
      pointerEvents: position === 0 ? 'auto' : 'none', // Only the middle card is clickable
      position: 'absolute',
      transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
    };
  };

  return (
    <section id="projects" className="section projects-section">
      <div className="container">
        <h2 className="section-title">My Projects</h2>
        
        <div className="projects-carousel-wrapper">
          <div className="projects-grid">
            {projectData.map((project, index) => (
              <div className="project" key={index} style={getStyles(index)}>
                <div className="project-card">
                  
                  {/* Image & Overlay Area */}
                  <div className="project-image-wrapper">
                    <img 
                      src={`/pictures/${project.title.replace(/\s+/g, '-').toLowerCase()}.jpg`} 
                      alt={project.title}
                      className="project-img"
                      // Fallback if image is missing
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/400x200?text=Project+Preview'; }}
                    />
                    <div className="project-overlay">
                      <a href={project.link} target="_blank" rel="noreferrer" className="btn-overlay">View Code</a>
                      <a href={project.url} target="_blank" rel="noreferrer" className="btn-overlay">Live Demo</a>
                    </div>
                  </div>

                  {/* Content Area */}
                  <div className="project-content">
                    <h3 className="project-title">{project.title}</h3>
                    <p className="project-description">{project.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Controls */}
          <button id="prev" className="nav-btn" onClick={handlePrev}>&lt;</button>
          <button id="next" className="nav-btn" onClick={handleNext}>&gt;</button>
        </div>
      </div>
    </section>
  );
};

export default Projects;