import React, { useEffect, useRef } from 'react';
import Typewriter from 'typewriter-effect';
import { FaLinkedin, FaGithub, FaTwitter, FaInstagram, FaArrowRight, FaDownload, FaReact, FaNodeJs } from 'react-icons/fa';
import { SiTypescript, SiNextdotjs } from 'react-icons/si';
import { motion } from 'framer-motion';

const SOCIALS = [
  { href: 'https://github.com/andrewyashua', label: 'GitHub', icon: <FaGithub /> },
  { href: 'https://www.linkedin.com/in/andrew-yashua-ab3434300', label: 'LinkedIn', icon: <FaLinkedin /> },
  { href: 'https://x.com/andrewblaq_', label: 'Twitter / X', icon: <FaTwitter /> },
  { href: 'https://www.instagram.com/andrewblaq_/', label: 'Instagram', icon: <FaInstagram /> },
];

/* Twinkling starfield rendered on a canvas behind the hero content */
const Starfield = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let frameId;
    let stars = [];

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      const count = Math.min(180, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 6000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: (Math.random() * 1.3 + 0.3) * window.devicePixelRatio,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.005,
        drift: Math.random() * 0.06 + 0.02,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isLight = document.body.classList.contains('light');
      for (const s of stars) {
        s.phase += s.speed;
        s.y -= s.drift;
        if (s.y < -4) s.y = canvas.height + 4;
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(163, 95, 44, ${twinkle * 0.35})`
          : `rgba(244, 200, 138, ${twinkle * 0.8})`;
        ctx.fill();
      }
      frameId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);

    if (reduceMotion) {
      // Render a single static frame instead of animating
      const isLight = document.body.classList.contains('light');
      for (const s of stars) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? 'rgba(163, 95, 44, 0.3)' : 'rgba(244, 200, 138, 0.6)';
        ctx.fill();
      }
    } else {
      frameId = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay, ease: 'easeOut' },
  }),
};

const Hero = () => {
  return (
    <section id="home" className="hero-section">
      <Starfield />

      <div className="hero-aurora" aria-hidden="true">
        <div className="aurora-blob a1" />
        <div className="aurora-blob a2" />
        <div className="aurora-blob a3" />
      </div>

      <div className="container">
        <div className="hero-inner">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}>
            <span className="hero-badge">
              <span className="dot" />
              Available for projects &amp; collaboration
            </span>
          </motion.div>

          <motion.div
            className="profile-orbit"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
          >
            {/* Orbiting Tech Icons */}
            <div className="orbit-item item-react" title="React"><FaReact /></div>
            <div className="orbit-item item-ts" title="TypeScript"><SiTypescript /></div>
            <div className="orbit-item item-next" title="Next.js"><SiNextdotjs /></div>
            <div className="orbit-item item-node" title="Node.js"><FaNodeJs /></div>

            <img
              src="/pictures/profile.png"
              alt="Andrew Yashua"
              className="profile-picture"
            />
          </motion.div>

          <motion.h1 className="hero-title" variants={fadeUp} initial="hidden" animate="visible" custom={0.3}>
            <span className="hand">Hi there, I'm</span>
            <span className="gradient-text">Andrew Yashua</span>
          </motion.h1>

          <motion.div className="hero-subtitle" variants={fadeUp} initial="hidden" animate="visible" custom={0.45}>
            <span>I am a</span>
            <span className="typewriter">
              <Typewriter
                options={{
                  strings: [
                    'Software Developer',
                    'Web Developer',
                    'Frontend Developer',
                    'Tech Enthusiast',
                    'Learner & Explorer',
                  ],
                  autoStart: true,
                  loop: true,
                  deleteSpeed: 50,
                  delay: 75,
                }}
              />
            </span>
          </motion.div>

          <motion.p className="hero-tagline" variants={fadeUp} initial="hidden" animate="visible" custom={0.6}>
            I build interactive, responsive web experiences from Abuja, Nigeria —
            turning ideas into clean, pixel-perfect interfaces with React.
          </motion.p>

          <motion.div className="hero-cta-row" variants={fadeUp} initial="hidden" animate="visible" custom={0.75}>
            <a href="#projects" className="btn btn-primary">
              View My Work <FaArrowRight />
            </a>
            <a href="/my-resume.pdf" download="andrew-yashua-resume.pdf" className="btn btn-ghost">
              <FaDownload /> Resume
            </a>
          </motion.div>

          <motion.div className="hero-socials" variants={fadeUp} initial="hidden" animate="visible" custom={0.9}>
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label={s.label}
              >
                {s.icon}
              </a>
            ))}
          </motion.div>
        </div>
      </div>

      <div className="scroll-cue" aria-hidden="true">
        <div className="mouse" />
        <span>Scroll</span>
      </div>
    </section>
  );
};

export default Hero;
