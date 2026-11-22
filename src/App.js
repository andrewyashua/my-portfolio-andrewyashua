import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';

// Components
import CustomCursor from './components/CustomCursor';
import Loader from './components/Loader';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import NavTiles from './components/NavTiles';
import Projects from './components/Projects';
import About from './components/About';
import Journal from './components/Journal';
import InstagramGrid from './components/InstagramGrid';
import Contact from './components/contact';
import Footer from './components/Footer';
import NotFound from './components/NotFound';
import ScrollSequence from './components/ScrollSequence';
import scrollVideosConfig from './data/scrollVideos.json';

// Main Single-Page Portfolio View
const Home = ({ visitorName }) => {
  const heroSequences = scrollVideosConfig.filter((s) => s.placement === 'hero');
  const workSequences = scrollVideosConfig.filter((s) => s.placement === 'work');

  return (
    <>
      <Helmet>
        <title>Andrew Yashua — Solo Founder & Software Developer</title>
        <meta
          name="description"
          content="Andrew Yashua — Solo founder & software developer in Abuja, Nigeria. I build apps people actually use: Camply, WikiScribe, RAMPANT, Verifi."
        />
        <meta
          name="keywords"
          content="Andrew Yashua, Solo Founder, Software Developer, Abuja Nigeria, React 19, TypeScript, Camply, WikiScribe"
        />
      </Helmet>

      <Hero visitorName={visitorName} />
      <NavTiles />

      {/* Sequence after Hero / before Work (e.g. transparent alpha sequence) */}
      {heroSequences.map((seq) => (
        <ScrollSequence key={seq.id} id={seq.id} />
      ))}

      <Projects />

      {/* Sequence after Work / before About (e.g. keyed greenscreen sequence) */}
      {workSequences.map((seq) => (
        <ScrollSequence key={seq.id} id={seq.id} />
      ))}

      <About />
      <Journal />
      <InstagramGrid />
      <Contact />
    </>
  );
};

function App() {
  const [visitorName, setVisitorName] = useState('');
  const [showLoader, setShowLoader] = useState(false);

  // Check visitor preferences and loader session
  useEffect(() => {
    try {
      const storedName = localStorage.getItem('visitor_name');
      if (storedName) {
        setVisitorName(storedName);
      }

      const seen = sessionStorage.getItem('portfolio_loader_seen');
      if (!seen) {
        setShowLoader(true);
      }
    } catch (e) {
      // Ignore localStorage issues
    }
  }, []);

  // Initialize Lenis smooth scroll (respecting prefers-reduced-motion)
  useEffect(() => {
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')?.matches
      : false;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      if (lenis && typeof lenis.destroy === 'function') {
        lenis.destroy();
      }
    };
  }, []);

  const handleLoaderComplete = (name) => {
    if (name) {
      setVisitorName(name);
    }
    setShowLoader(false);
  };

  return (
    <Router>
      <div className="portfolio-app">
        {/* Subtle noise grain overlay */}
        <div className="grain-overlay" aria-hidden="true" />

        {/* Custom magnetic desktop cursor */}
        <CustomCursor />

        {/* Session Intro Loader */}
        <AnimatePresence mode="wait">
          {showLoader && (
            <Loader onFinish={handleLoaderComplete} />
          )}
        </AnimatePresence>

        {/* Sticky Mini Navigation */}
        <Navbar />

        {/* Core Main View */}
        <main id="main-content">
          <Routes>
            <Route path="/" element={<Home visitorName={visitorName} />} />
            <Route path="/journal" element={<Home visitorName={visitorName} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        {/* Footer with Spotify Telemetry & Socials */}
        <Footer />
      </div>
    </Router>
  );
}

export default App;
