import React from 'react';
import Typewriter from 'typewriter-effect';
import StatusBadge from './StatusBadge';


const Hero = () => {
  return (
    <section id="home" className="hero-section">
      <div className="container text-center">
        <div className="hero-content">
          <div className="nav-boxes left-nav">
            <a href="#home" className="nav-button">
              <i className="fa-solid fa-house-user"></i>
            </a>
            <a href="#about" className="nav-button">About</a>
            <a href="#skills" className="nav-button">Skills</a>
          </div>

          <div className="profile-oval">
            <img src="/pictures/pp2.jpeg" alt="Andrew Yashua" className="profile-picture" />
          </div>
                 {/* <StatusBadge />
 */}

          <div className="nav-boxes right-nav">
            <a href="#projects" className="nav-button">Projects</a>
            <a href="#certificates" className="nav-button">Certificates</a>
            <a href="#contact" className="nav-button">Contact</a>
          </div>
        </div>

        <div className="hero-content-text">
          <h1 className="hero-title">Hi, I'm Andrew Yashua</h1>
          <div className="hero-subtitle" style={{ 
            fontSize: '1.5rem', 
            minHeight: '50px', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center' 
          }}>
            <span style={{ marginRight: '10px' }}>I am a</span>
            <span style={{ color: '#4f46e5', fontWeight: 'bold' }}>
              <Typewriter
                options={{
                  strings: [
                    'Software Developer', 
                    'Tech Enthusiast', 
                    'Coding Aficionado', 
                    'Learner'
                  ],
                  autoStart: true,
                  loop: true,
                  deleteSpeed: 50,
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