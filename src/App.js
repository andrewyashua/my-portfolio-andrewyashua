import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import {
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaBootstrap,
  FaNodeJs,
  FaGitAlt,
  FaCodepen,
  FaDatabase,
  FaPaperPlane,
  FaPlug,
  FaLongArrowAltRight,
} from 'react-icons/fa';
import { SiTailwindcss, SiTypescript, SiNextdotjs, SiSupabase, SiPostgresql } from 'react-icons/si';

// Component Imports
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Footer from './components/Footer';
import Timeline from './components/Timeline';
import NotFound from './components/NotFound';
import ScrollToTop from './components/ScrollToTop';
import StatusBadge from './components/StatusBadge';

// Shared reveal animation
const fadeIn = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

/* Infinite tech marquee — track is duplicated for a seamless loop */
const MARQUEE_ITEMS = [
  { icon: <SiTypescript />, label: 'TypeScript' },
  { icon: <FaReact />, label: 'React' },
  { icon: <SiNextdotjs />, label: 'Next.js' },
  { icon: <FaNodeJs />, label: 'Node.js' },
  { icon: <SiTailwindcss />, label: 'Tailwind CSS' },
  { icon: <SiPostgresql />, label: 'PostgreSQL' },
  { icon: <SiSupabase />, label: 'Supabase' },
  { icon: <FaHtml5 />, label: 'HTML5' },
  { icon: <FaCss3Alt />, label: 'CSS3' },
  { icon: <FaGitAlt />, label: 'Git' },
];

const TechMarquee = () => (
  <div className="marquee" aria-hidden="true">
    <div className="marquee-track">
      {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
        <span key={i} className="marquee-item">
          {item.icon} {item.label}
        </span>
      ))}
    </div>
  </div>
);

// Main Landing Page
const Home = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    try {
      const response = await fetch("https://formspree.io/f/xzzvwozw", {
        method: "POST",
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => setStatus('idle'), 5000);
      } else {
        setStatus('error');
        setTimeout(() => setStatus('idle'), 5000);
      }
    } catch (err) {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  return (
    <>
      <Helmet>
        <title>Andrew Yashua | Software Developer</title>
        <meta
          name="description"
          content="Portfolio of Andrew Yashua, a Tech Enthusiast and Software Developer based in Abuja, Nigeria. Specializing in React and Web Development."
        />
        <meta
          name="keywords"
          content="Andrew Yashua, Software Developer, Abuja, React, Portfolio, Frontend"
        />
      </Helmet>

      <Hero />

      <TechMarquee />

      {/* About Section */}
      <motion.section
        id="about"
        className="section about-section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeIn}
      >
        <div className="container">
          <span className="section-eyebrow">Introduction</span>
          <h2 className="section-title">
            About <span className="gradient-text">Me</span>
          </h2>
          <div className="about-content" style={{ marginTop: '32px' }}>
            <div className="about-image-container">
              <img src="/pictures/bannerpic.jpg" alt="Workspace" className="about-image" />
              <span className="about-image-caption">where the magic happens ✦</span>
            </div>
            <div className="about-text">
              <p className="about-paragraph">
                Hello! I'm <span className="highlight-text">Andrew Yashua</span>, a Software
                Developer passionate about building interactive and responsive web applications.
              </p>
              <p className="about-paragraph">
                I began my coding journey in 2024 through FreeCodeCamp, learning front-end
                development and continuously expanding my skills toward full-stack development.
              </p>
              <p className="about-paragraph">
                Outside of coding, I enjoy reading, solving puzzles, exploring new web
                technologies, and building small web apps.
              </p>
              <StatusBadge />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Journey / Timeline Section */}
      <Timeline />

      {/* Skills Section — bento grid */}
      <motion.section
        id="skills"
        className="section skills-section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeIn}
      >
        <div className="container">
          <span className="section-eyebrow">Toolbox</span>
          <h2 className="section-title">
            My <span className="gradient-text">Skills</span>
          </h2>
          <p className="section-sub">
            The technologies I work with daily, and the ones I'm exploring next.
          </p>

          <div className="skills-grid">
            {/* Stack pipeline */}
            <div className="skill-card span-12 stack-path-card">
              <h3 className="skill-card-title">My Stack Path</h3>
              <p className="skill-card-sub">The rough picture of how I build today</p>
              <div className="stack-path">
                <span className="stack-step"><SiTypescript color="#3178C6" /> TypeScript</span>
                <FaLongArrowAltRight className="stack-arrow" />
                <span className="stack-step"><FaReact color="#61DAFB" /> React</span>
                <FaLongArrowAltRight className="stack-arrow" />
                <span className="stack-step"><SiNextdotjs /> Next.js</span>
                <FaLongArrowAltRight className="stack-arrow" />
                <span className="stack-step"><FaNodeJs color="#68A063" /> Node.js</span>
                <FaLongArrowAltRight className="stack-arrow" />
                <span className="stack-step"><FaPlug color="#e8a04c" /> APIs</span>
              </div>
            </div>

            {/* Frontend Core */}
            <div className="skill-card span-7">
              <h3 className="skill-card-title">Frontend Core</h3>
              <p className="skill-card-sub">My daily drivers for building the web</p>
              <div className="icons-container">
                <div className="icon-box" title="TypeScript"><SiTypescript color="#3178C6" /></div>
                <div className="icon-box" title="React"><FaReact color="#61DAFB" /></div>
                <div className="icon-box" title="Next.js"><SiNextdotjs /></div>
                <div className="icon-box" title="JavaScript"><FaJs color="#F7DF1E" /></div>
                <div className="icon-box" title="HTML5"><FaHtml5 color="#E34F26" /></div>
              </div>
              <div className="skill-tags">
                <span className="skill-tag">TypeScript-first</span>
                <span className="skill-tag">React Hooks</span>
                <span className="skill-tag">Next.js App Router</span>
                <span className="skill-tag">Semantic HTML</span>
              </div>
            </div>

            {/* Styling & UI */}
            <div className="skill-card span-5">
              <h3 className="skill-card-title">Styling &amp; UI</h3>
              <p className="skill-card-sub">Making it look right on every screen</p>
              <div className="icons-container">
                <div className="icon-box" title="Tailwind CSS"><SiTailwindcss color="#38BDF8" /></div>
                <div className="icon-box" title="CSS3"><FaCss3Alt color="#1572B6" /></div>
                <div className="icon-box" title="Bootstrap"><FaBootstrap color="#7952B3" /></div>
              </div>
              <div className="skill-tags">
                <span className="skill-tag">Tailwind CSS</span>
                <span className="skill-tag">Pure CSS</span>
                <span className="skill-tag">Responsive Design</span>
              </div>
            </div>

            {/* Learning Back-End */}
            <div className="skill-card span-4">
              <h3 className="skill-card-title">Learning Back-End</h3>
              <p className="skill-card-sub">Where I'm growing right now</p>
              <div className="icons-container">
                <div className="icon-box" title="Node.js"><FaNodeJs color="#68A063" /></div>
                <div className="icon-box" title="PostgreSQL"><SiPostgresql color="#4169E1" /></div>
                <div className="icon-box" title="Supabase"><SiSupabase color="#3ECF8E" /></div>
                <div className="icon-box" title="Databases"><FaDatabase color="#e8a04c" /></div>
              </div>
              <div className="skill-tags">
                <span className="skill-tag learning">Node.js</span>
                <span className="skill-tag learning">REST APIs</span>
                <span className="skill-tag learning">PostgreSQL · PLpgSQL</span>
                <span className="skill-tag learning">Supabase</span>
              </div>
            </div>

            {/* Tools */}
            <div className="skill-card span-4">
              <h3 className="skill-card-title">Tools &amp; Workflow</h3>
              <p className="skill-card-sub">How I ship</p>
              <div className="icons-container">
                <div className="icon-box" title="Git"><FaGitAlt color="#F05032" /></div>
                <div className="icon-box" title="CodePen"><FaCodepen color="#e8a04c" /></div>
              </div>
              <div className="skill-tags">
                <span className="skill-tag">Git &amp; GitHub</span>
                <span className="skill-tag">VS Code</span>
                <span className="skill-tag">CodePen</span>
              </div>
            </div>

            {/* Approach */}
            <div className="skill-card span-4">
              <h3 className="skill-card-title">How I Work</h3>
              <p className="skill-card-sub">Beyond the code</p>
              <div className="skill-tags" style={{ marginTop: '8px' }}>
                <span className="skill-tag">Clean, reusable components</span>
                <span className="skill-tag">Mobile-first</span>
                <span className="skill-tag">Curious by default</span>
                <span className="skill-tag">Puzzle solver</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <Projects />

      {/* Contact Section */}
      <motion.section
        id="contact"
        className="section contact-section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeIn}
      >
        <div className="contact-glow" aria-hidden="true" />
        <div className="container">
          <div className="text-center">
            <span className="section-eyebrow" style={{ justifyContent: 'center' }}>Contact</span>
            <h2 className="section-title">
              Let's Build Something <span className="gradient-text">Together</span>
            </h2>
          </div>

          <div className="contact-form-container" style={{ marginTop: '40px' }}>
            <p className="contact-intro">
              Have a question or want to work together? My inbox is always open.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="name" className="form-label">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-input"
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-input"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="message" className="form-label">Message</label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  className="form-input"
                  placeholder="Your message..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>
              <div className="form-button-container">
                <button type="submit" className="btn btn-primary" disabled={status === 'submitting'}>
                  {status === 'submitting' ? 'Sending...' : 'Send Message'} <FaPaperPlane />
                </button>
              </div>
            </form>

            <div className="social-links-container">
              <p>Or connect with me on:</p>
              <div className="social-links">
                <a
                  href="https://www.linkedin.com/in/andrew-yashua-ab3434300"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="LinkedIn"
                >
                  <i className="fa-brands fa-linkedin"></i>
                </a>
                <a
                  href="https://github.com/andrewyashua"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="GitHub"
                >
                  <i className="fa-brands fa-github"></i>
                </a>
                <a
                  href="https://x.com/andrewblaq_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="Twitter / X"
                >
                  <i className="fa-brands fa-twitter"></i>
                </a>
                <a
                  href="https://www.instagram.com/andrewblaq_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-link"
                  aria-label="Instagram"
                >
                  <i className="fa-brands fa-instagram"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Floating success/error toasts */}
      {status === 'success' && (
        <div className="toast success-toast">
          <span>Message sent successfully! 🚀</span>
        </div>
      )}
      {status === 'error' && (
        <div className="toast error-toast">
          <span>Failed to send message. Please try again. ⚠️</span>
        </div>
      )}
    </>
  );
};

// App Entry Point with Routing
function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <ScrollToTop />
      </div>
    </Router>
  );
}

export default App;
