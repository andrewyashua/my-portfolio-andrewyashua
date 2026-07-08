import React from 'react';
import { FaLinkedin, FaGithub, FaTwitter, FaInstagram } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="footer-logo">
          Andrew Yashua<span className="gradient-text">.</span>
        </p>
        <p className="footer-tagline">Building the web, one component at a time.</p>

        <div className="social-links" style={{ marginBottom: '26px' }}>
          <a href="https://github.com/andrewyashua" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="GitHub">
            <FaGithub />
          </a>
          <a href="https://www.linkedin.com/in/andrew-yashua-ab3434300" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="LinkedIn">
            <FaLinkedin />
          </a>
          <a href="https://x.com/andrewblaq_" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Twitter / X">
            <FaTwitter />
          </a>
          <a href="https://www.instagram.com/andrewblaq_/" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
            <FaInstagram />
          </a>
        </div>

        <p className="footer-note">
          &copy; {new Date().getFullYear()} Andrew Yashua. Crafted with{' '}
          <span className="heart">♥</span> in Abuja, Nigeria.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
