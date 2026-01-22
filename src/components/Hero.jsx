import React from 'react';
import Typewriter from 'typewriter-effect';
import StatusBadge from './StatusBadge';

const Hero = () => {
  return (
    <section id="home" className="hero-section">
      {/* Spinning background image */}
      <div className="hero-bg-spin">
        <img src="/pictures/SPLAH.logo.png" alt="Spinning background" />
      </div>

      <div className="container text-center hero-foreground">
        <div className="hero-content">
          <div className="nav-boxes left-nav">
            <a href="#about" className="nav-button">About</a>
            <a href="#skills" className="nav-button">Skills</a>
          </div>

          <div className="profile-oval">
            <img
              src="/pictures/pp2.jpeg"
              alt="Andrew Yashua"
              className="profile-picture"
            />
          </div>

          <div className="nav-boxes right-nav">
            <a href="#projects" className="nav-button">Projects</a>
            <a href="#contact" className="nav-button">Contact</a>
          </div>
        </div>

        <div className="hero-content-text">
          <h1 className="hero-title">Hi, I'm Andrew Yashua</h1>

          <div className="hero-subtitle" style={{ 
  display: 'flex', 
  justifyContent: 'center', 
  alignItems: 'center', 
  gap: '12px',          /* space between text and typewriter */
  fontSize: '1.6rem',   /* slightly bigger */
  fontWeight: 500,
  color: '#e5e7eb',     /* light gray for readability */
  flexWrap: 'wrap'
}}>
  <span className="hero-subtitle-highlight" style={{ color: '#4f46e5', fontWeight: 700 }}>I am a</span>
  <span className="typewriter">
    <Typewriter
      options={{
        strings: [
          'Software Developer',
          'Web Developer',
          'Frontend Developer',
          'Tech Enthusiast',
          'Coding Aficionado',
          'Learner & Explorer',
        ],
        autoStart: true,
        loop: true,
        deleteSpeed: 50,
        delay: 75,          // typing speed
      }}
    />
  </span>
</div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
