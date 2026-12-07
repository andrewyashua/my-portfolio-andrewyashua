import React, { useState, useEffect, useRef } from 'react';
import { FaPaperPlane } from 'react-icons/fa';
import TornPaper from './TornPaper';
import { SquiggleUnderline } from './Doodles';
import { useVisitor } from '../context/VisitorContext';
import { andyPad, storage, STORAGE_KEYS } from '../andy';

const Contact = () => {
  const { name: visitorName } = useVisitor();
  const [formData, setFormData] = useState(() => ({
    name: visitorName || storage.get(STORAGE_KEYS.NAME) || '',
    email: '',
    message: '',
  }));
  const nameEditedRef = useRef(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'

  useEffect(() => {
    if (!nameEditedRef.current) {
      setFormData((prev) => ({
        ...prev,
        name: visitorName || storage.get(STORAGE_KEYS.NAME) || '',
      }));
    }
  }, [visitorName]);

  const handleChange = (e) => {
    if (e.target.name === 'name') {
      nameEditedRef.current = true;
    }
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
    <section id="contact" className="comic-contact-section" data-theme="hero" aria-label="Contact and Inquiries">
      <div className="comic-section-header" {...andyPad()}>
        <span className="cap">Issue #05</span>
        <h2 className="comic-section-title font-comic">SAY HI</h2>
        <SquiggleUnderline color="var(--accent)" className="comic-contact-squiggle" />
      </div>

      <TornPaper
        seed="contact-card-dispatch"
        sides={['top', 'right', 'bottom', 'left']}
        {...andyPad({ act: 'wave' })}
        amplitude={7}
        tape={true}
        tapeCorner="top-left"
        className="comic-contact-card"
      >
        <div className="comic-contact-meta font-mono">
          <span className="cap" style={{ alignSelf: 'flex-start' }}>COMMUNICATIONS // DISPATCH</span>
          <p className="comic-contact-intro">
            Have a project, contract proposal, or high-conviction problem to solve? Send a dispatch directly into my inbox.
          </p>
          <div className="comic-contact-direct">
            <span className="comic-direct-label">{'// DIRECT EMAIL:'}</span>
            <a href="mailto:andrewyashua@gmail.com" className="comic-direct-link font-comic">
              andrewyashua@gmail.com
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="comic-contact-form">
          <div className="comic-form-group">
            <label htmlFor="contact-name" className="comic-form-label font-mono">YOUR NAME</label>
            <input
              type="text"
              id="contact-name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Peter Parker"
              className="comic-input font-mono"
            />
          </div>

          <div className="comic-form-group">
            <label htmlFor="contact-email" className="comic-form-label font-mono">YOUR EMAIL</label>
            <input
              type="email"
              id="contact-email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. peter@dailybugle.com"
              className="comic-input font-mono"
            />
          </div>

          <div className="comic-form-group">
            <label htmlFor="contact-msg" className="comic-form-label font-mono">DISPATCH MESSAGE</label>
            <textarea
              id="contact-msg"
              name="message"
              required
              rows={4}
              value={formData.message}
              onChange={handleChange}
              placeholder="What are we building?"
              className="comic-input comic-textarea font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="btn comic-btn-submit"
          >
            {status === 'submitting' ? (
              'DISPATCHING...'
            ) : status === 'success' ? (
              'DISPATCH SENT! ✓'
            ) : status === 'error' ? (
              'FAILED - RETRY'
            ) : (
              <>SEND DISPATCH <FaPaperPlane style={{ marginLeft: '8px' }} /></>
            )}
          </button>
        </form>
      </TornPaper>
    </section>
  );
};

export default Contact;
