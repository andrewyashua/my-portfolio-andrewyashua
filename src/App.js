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
import Flipbook from './components/Flipbook';
import MusicBar from './components/MusicBar';
import TornDivider from './components/TornDivider';
import VisitorPromptModal from './components/VisitorPromptModal';
import ChoosePathModal from './components/ChoosePathModal';
import { VisitorProvider, useVisitor } from './context/VisitorContext';
import stripsConfig from './data/strips.json';
import { Andy } from './andy';

// Main Single-Page Portfolio View
const Home = () => {
  // Group flipbooks by their "group" field
  const groups = {};
  stripsConfig.forEach((s) => {
    if (s.group) {
      if (!groups[s.group]) groups[s.group] = [];
      groups[s.group].push(s);
    }
  });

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

      <Hero />
      <NavTiles />

      <Projects />

      {/* Torn Paper Divider between Work and Flipbook with peeking cutout-07 */}
      <TornDivider seed="div-work-flip" peekingCutoutId="cutout-07" peekingSide="right" />

      {/* Flipbook Section: Stop-motion panels after Work */}
      {groups['work-after'] && groups['work-after'].length > 0 && (
        <section className="flipbook-section" data-theme="work">
          <div className="flipbook-row">
            {groups['work-after'].map((s) => (
              <Flipbook key={s.id} id={s.id} />
            ))}
          </div>
        </section>
      )}

      {/* Torn Paper Divider before About */}
      <TornDivider seed="div-flip-about" />

      <About />

      {/* Torn Paper Divider before Journal */}
      <TornDivider seed="div-about-journal" />

      <Journal />
      <InstagramGrid />
      <Contact />
      <Andy />
    </>
  );
};

function AppShell() {
  const [showLoader, setShowLoader] = useState(false);
  const { openPath } = useVisitor();

  // Check loader session safely
  useEffect(() => {
    try {
      const seen = sessionStorage.getItem('portfolio_loader_seen');
      if (!seen) {
        setShowLoader(true);
      }
    } catch (e) {
      // Blocked storage: show loader in memory once
      setShowLoader(true);
    }
  }, []);

  // Initialize Lenis smooth scroll (respecting prefers-reduced-motion and skipping touch devices)
  useEffect(() => {
    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')?.matches
      : false;
    const isCoarsePointer = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(pointer: coarse)')?.matches
      : false;
    if (prefersReducedMotion || isCoarsePointer) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      if (lenis && typeof lenis.destroy === 'function') {
        lenis.destroy();
      }
    };
  }, []);

  const handleLoaderComplete = () => {
    setShowLoader(false);
    try {
      const pathSeen = sessionStorage.getItem('ay_path_shown');
      if (!pathSeen) {
        sessionStorage.setItem('ay_path_shown', 'true');
        openPath();
      }
    } catch (e) {
      openPath();
    }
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

        {/* Press Pass Reset / Name Prompt Dialog */}
        <VisitorPromptModal />

        {/* Phase 2: Choose Your Path Dialog */}
        <ChoosePathModal />

        {/* Fixed Comic Music Telemetry Bar */}
        <MusicBar />

        {/* Sticky Mini Navigation */}
        <Navbar />

        {/* Core Main View */}
        <main id="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/journal" element={<Home />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        {/* Footer with Spotify Telemetry & Socials */}
        <Footer />
      </div>
    </Router>
  );
}

function App() {
  return (
    <VisitorProvider>
      <AppShell />
    </VisitorProvider>
  );
}

export default App;
