import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { 
  FaHtml5, 
  FaCss3Alt, 
  FaJs, 
  FaReact, 
  FaVuejs, 
  FaAngular, 
  FaBootstrap 
} from 'react-icons/fa';

// Component Imports
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Footer from './components/Footer';
import Timeline from './components/Timeline';
import NotFound from './components/NotFound';
import ScrollToTop from './components/ScrollToTop';

// Animation variants for reusability across sections
const fadeIn = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

// Main Landing Page Component
const Home = () => (
  <>

  <Helmet>
        <title>Andrew Yashua | Software Developer</title>
        <meta name="description" content="Portfolio of Andrew Yashua, a Tech Enthusiast and Software Developer based in Abuja, Nigeria. Specializing in React and Web Development." />
        <meta name="keywords" content="Andrew Yashua, Software Developer, Abuja, React, Portfolio, Frontend" />
    </Helmet>
    <Hero />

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
        <h2 className="section-title about-title">About Me</h2>
        <div className="about-content">
          <div className="about-image-container">
            <img src="/pictures/bannerpic.jpg" alt="Workspace" className="about-image" />
          </div>
          <div className="about-text">
            <p className="about-paragraph">
              Hello! I'm <span className="highlight-text">Andrew Yashua</span>, a Software Developer...
            </p>
            <p className="about-paragraph">
              I began my coding journey in 2024 through FreeCodeCamp...
            </p>
            <p>
              Outside of coding, I enjoy unwinding by playing games...
            </p>
          </div>
        </div>
      </div>
    </motion.section>

    {/* Integrated Timeline Section */}
    <Timeline />

    {/* Skills Section */}
    <motion.section 
      id="skills" 
      className="section skills-section"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeIn}
    >
      <div className="container">
        <h2 className="section-title skills-title">My Skills</h2>
        <div className="skills-grid">
          {/* Frontend Card */}
          <div className="skill-card">
            <h3 className="skill-card-title">Frontend</h3>
            <div className="icons-container" style={{ display: 'flex', gap: '15px', fontSize: '2.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
              <div className="icon-box" title="HTML5"><FaHtml5 color="#E34F26" /></div>
              <div className="icon-box" title="CSS3"><FaCss3Alt color="#1572B6" /></div>
              <div className="icon-box" title="JavaScript"><FaJs color="#F7DF1E" /></div>
              <div className="icon-box" title="React"><FaReact color="#61DAFB" /></div>
            </div>
            <ul className="skill-list" style={{ marginTop: '1rem' }}>
              <li>HTML5, CSS3, JavaScript</li>
              <li>React, Vue.js, Angular</li>
            </ul>
          </div>

          {/* Frameworks Card */}
          <div className="skill-card">
            <h3 className="skill-card-title">Frameworks</h3>
            <div className="icons-container" style={{ display: 'flex', gap: '15px', fontSize: '2.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
              <div className="icon-box" title="Vue"><FaVuejs color="#4FC08D" /></div>
              <div className="icon-box" title="Angular"><FaAngular color="#DD0031" /></div>
              <div className="icon-box" title="Bootstrap"><FaBootstrap color="#7952B3" /></div>
            </div>
            <ul className="skill-list" style={{ marginTop: '1rem' }}>
              <li>Pure CSS, Bootstrap</li>
              <li>Tailwind (Learning)</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.section>

    <Projects />

    {/* Certificates Section */}
    <motion.section 
      id="certificates" 
      className="section certificates-section"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeIn}
    >
      <div className="container">
        <h2 className="section-title certificates-title">My Certificates</h2>
        <div className="certificates-grid">
          <div className="certificate-card">
            <img src="/pictures/responsive-web-design cover.png" alt="Responsive Web Design" className="certificate-image" />
            <div className="certificate-content">
              <h3 className="certificate-title">Responsive Web Design</h3>
              <a href="https://www.freecodecamp.org/certification/andrewyashua/responsive-web-design" className="certificate-link">
                View Credential
                <svg className="link-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.section>

    {/* Contact Section */}
    <motion.section 
      id="contact" 
      className="section contact-section"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeIn}
    >
      <div className="container">
        <h2 className="section-title contact-title">Get In Touch</h2>
        <div className="contact-form-container">
          <p className="contact-intro">Have a question or want to work together? Feel free to reach out!</p>
          <form action="https://formspree.io/f/xzzvwozw" method="POST">
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="name" className="form-label">Name</label>
              <input type="text" id="name" name="name" className="form-input" placeholder="Your Name" required />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="email" className="form-label">Email</label>
              <input type="email" id="email" name="email" className="form-input" placeholder="your.email@example.com" required />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="message" className="form-label">Message</label>
              <textarea id="message" name="message" rows="5" className="form-input" placeholder="Your message..." required></textarea>
            </div>
            <div className="form-button-container">
              <button type="submit" className="submit-button">Send Message</button>
            </div>
          </form>
          <div className="social-links-container">
            <p>Or connect with me on:</p>
            <div className="social-links">
              <a href="#" className="social-link" aria-label="LinkedIn"><i className="fa-brands fa-linkedin"></i></a>
              <a href="#" className="social-link" aria-label="Github"><i className="fa-brands fa-github"></i></a>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  </>
);

// App Entry Point with Routing
function App() {
  return (
    <Router>
      <div className="App antialiased">
        <Navbar />
        <main>
          <Routes>
            {/* The Main Route renders the Home component */}
            <Route path="/" element={<Home />} />
            {/* Catch-all route for 404 errors */}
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