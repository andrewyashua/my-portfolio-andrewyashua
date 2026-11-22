import React, { useState } from 'react';
import { FaPaperPlane, FaGithub, FaTwitter, FaLinkedin, FaInstagram, FaBookOpen } from 'react-icons/fa';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    try {
      const response = await fetch('https://formspree.io/f/xzzvwozw', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => setStatus('idle'), 6000);
      } else {
        setStatus('error');
        setTimeout(() => setStatus('idle'), 6000);
      }
    } catch (err) {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 6000);
    }
  };

  return (
    <section id="contact" className="contact-section" aria-label="Contact and Inquiries">
      <div className="container">
        <div className="section-head">
          <div className="section-meta font-mono">
            <span className="section-num">[04]</span>
            <span className="section-tag">COMMUNICATIONS DIRECTORY</span>
          </div>
          <h2 className="section-heading font-display">
            SAY <span className="accent-word">HI</span>
          </h2>
          <p className="section-desc">
            Have a project, contract proposal, or high-conviction problem to solve? Send a message directly into my inbox.
          </p>
        </div>

        <div className="contact-grid">
          {/* Direct channels / metadata */}
          <div className="contact-info-col font-mono">
            <div className="contact-channel-card">
              <span className="channel-title text-accent">{'// DIRECT INBOX'}</span>
              <a
                href="mailto:andrewyashua@gmail.com" // TODO: Verify preferred primary email
                className="channel-link font-display"
              >
                andrewyashua@gmail.com
              </a>
              <p className="channel-note">
                Encrypted or direct inquiry. Responses typically within 24 hours.
              </p>
            </div>

            <div className="contact-channel-card">
              <span className="channel-title">{'// TELEMETRY'}</span>
              <div className="channel-meta-rows">
                <div className="meta-row">
                  <span className="label">LOCATION:</span>
                  <span className="val">Abuja, Nigeria [UTC+1 / WAT]</span>
                </div>
                <div className="meta-row">
                  <span className="label">AVAILABILITY:</span>
                  <span className="val text-accent">Active for Q1/Q2 Sprints</span>
                </div>
                <div className="meta-row">
                  <span className="label">PGP / SECURITY:</span>
                  <span className="val">[TODO: Key on request]</span>
                </div>
              </div>
            </div>

            <div className="contact-socials-block">
              <span className="channel-title">{'// VERIFIED DISPATCH CHANNELS'}</span>
              <div className="socials-list font-mono">
                <a
                  href="https://github.com/andrewyashua"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-strip-link"
                >
                  <FaGithub /> <span>{'GITHUB // @andrewyashua'}</span>
                </a>
                <a
                  href="https://x.com/andrewblaq_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-strip-link"
                >
                  <FaTwitter /> <span>{'X (TWITTER) // @andrewblaq_'}</span>
                </a>
                <a
                  href="https://substack.com" // TODO: Add exact Substack handle
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-strip-link"
                >
                  <FaBookOpen /> <span>{"SUBSTACK // ANDREW'S JOURNAL [TODO]"}</span>
                </a>
                <a
                  href="https://www.linkedin.com/in/andrew-yashua-ab3434300"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-strip-link"
                >
                  <FaLinkedin /> <span>{'LINKEDIN // ANDREW YASHUA'}</span>
                </a>
                <a
                  href="https://www.instagram.com/andrewblaq_/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-strip-link"
                >
                  <FaInstagram /> <span>{'INSTAGRAM // @andrewblaq_'}</span>
                >
                  <FaInstagram /> <span>INSTAGRAM // @andrewblaq_</span>
                </a>
              </div>
            </div>
          </div>

          {/* Formspree Form Box */}
          <div className="contact-form-col">
            <form onSubmit={handleSubmit} className="contact-dark-form">
              <div className="form-head font-mono">
                <span>MESSAGE_DISPATCH // v2.6</span>
                <span className="text-accent">* REQUIRED FIELDS</span>
              </div>

              <div className="form-group font-mono">
                <label htmlFor="contact-name" className="form-label">
                  01. YOUR MONIKER / NAME *
                </label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  required
                  placeholder="e.g. Elena Rostova"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="form-group font-mono">
                <label htmlFor="contact-email" className="form-label">
                  02. ELECTRONIC MAIL (REPLY-TO) *
                </label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  required
                  placeholder="elena@domain.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="form-group font-mono">
                <label htmlFor="contact-message" className="form-label">
                  03. TRANSMISSION / MESSAGE *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  placeholder="Tell me what you're building, budget/timeline constraints, or just say hello."
                  value={formData.message}
                  onChange={handleChange}
                  className="form-textarea"
                />
              </div>

              <div className="form-submit-row">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="btn-solid font-mono w-full"
                >
                  {status === 'submitting' ? 'DISPATCHING...' : 'DISPATCH TRANSMISSION'}
                  <FaPaperPlane className="icon-right" />
                </button>
              </div>

              {status === 'success' && (
                <div className="form-alert success font-mono">
                  [SUCCESS]: Message delivered to Andrew's terminal. Expect reply shortly.
                </div>
              )}

              {status === 'error' && (
                <div className="form-alert error font-mono">
                  [ERROR]: Transmission failed to dispatch. Email directly at andrewyashua@gmail.com.
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
