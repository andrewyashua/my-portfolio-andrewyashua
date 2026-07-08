import React from 'react';
import { VerticalTimeline, VerticalTimelineElement } from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { FaGraduationCap, FaCode, FaAward, FaLaptopCode, FaExternalLinkAlt } from 'react-icons/fa';

const TIMELINE = [
  {
    type: 'work',
    icon: <FaCode />,
    date: '2024 — Present',
    title: 'Software Developer',
    subtitle: 'Abuja, Nigeria',
    body: 'Specializing in React, web development, and building responsive applications. Focusing on component reusability and clean architecture.',
  },
  {
    type: 'work',
    icon: <FaLaptopCode />,
    date: '2026 — Present',
    title: 'Front-End Developer',
    subtitle: 'React & Modern Web',
    body: 'Designing and building responsive, interactive user interfaces with React, Tailwind CSS, and JavaScript. Focused on smooth user experiences and pixel-perfect designs.',
  },
  {
    type: 'education',
    icon: <FaGraduationCap />,
    date: '2026 — Present',
    title: 'Education & Learning',
    subtitle: 'Software Development Path',
    body: 'Expanding from front-end to full-stack by learning Node.js, REST APIs, and PostgreSQL, while continuing to build TypeScript-first React and Next.js interfaces.',
  },
  {
    type: 'cert',
    icon: <FaAward />,
    date: '2025',
    title: 'Front End Development Libraries',
    subtitle: 'FreeCodeCamp Certification',
    body: 'Mastered React, Redux, Sass, and Bootstrap. Built 5 major projects to verify skills.',
    credential: 'https://www.freecodecamp.org/certification/andrewyashua/front-end-development-libraries',
  },
  {
    type: 'cert',
    icon: <FaAward />,
    date: '2024',
    title: 'JavaScript Algorithms & Data Structures',
    subtitle: 'FreeCodeCamp Certification',
    body: 'Solved complex algorithmic challenges using functional programming and OOP concepts.',
    credential: 'https://www.freecodecamp.org/certification/andrewyashua/javascript-algorithms-and-data-structures-v8',
  },
  {
    type: 'cert',
    icon: <FaAward />,
    date: '2024',
    title: 'Responsive Web Design',
    subtitle: 'FreeCodeCamp Certification',
    body: 'Learned to build responsive websites with HTML5, CSS3, Flexbox, and Grid, applying best practices for modern web design.',
    credential: 'https://www.freecodecamp.org/certification/andrewyashua/responsive-web-design',
  },
];

const Timeline = () => {
  const contentStyle = {
    background: 'var(--surface)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    boxShadow: 'none',
    color: 'var(--text)',
    padding: '24px 26px',
  };

  const arrowStyle = { borderRight: '7px solid var(--border-strong)' };

  const iconStyle = {
    background: 'var(--bg-soft)',
    color: 'var(--accent)',
    border: '2px solid var(--accent-deep)',
    boxShadow: '0 0 0 4px var(--bg), 0 0 24px var(--accent-glow)',
  };

  return (
    <section id="journey" className="section timeline-section">
      <div className="container">
        <div className="text-center" style={{ marginBottom: '56px' }}>
          <span className="section-eyebrow" style={{ justifyContent: 'center' }}>Timeline</span>
          <h2 className="section-title">
            My <span className="gradient-text">Journey</span>
          </h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>
            Experience, education &amp; certifications — the road so far.
          </p>
        </div>

        <VerticalTimeline lineColor="transparent">
          {TIMELINE.map((item) => (
            <VerticalTimelineElement
              key={item.title}
              className={`vertical-timeline-element--${item.type}`}
              contentStyle={contentStyle}
              contentArrowStyle={arrowStyle}
              date={item.date}
              iconStyle={iconStyle}
              icon={item.icon}
            >
              <h3 className="tl-title">{item.title}</h3>
              <h4 className="tl-subtitle">{item.subtitle}</h4>
              <p className="tl-body">{item.body}</p>
              {item.credential && (
                <a
                  href={item.credential}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tl-link"
                >
                  View Credential <FaExternalLinkAlt size={11} />
                </a>
              )}
            </VerticalTimelineElement>
          ))}
        </VerticalTimeline>
      </div>
    </section>
  );
};

export default Timeline;
