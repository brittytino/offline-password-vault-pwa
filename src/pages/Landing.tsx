import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { Facts, Finale, Footer, Questions, Reviews } from '../components/landing/Closing';
import HowItWorks from '../components/landing/HowItWorks';
import LandingNav from '../components/landing/LandingNav';
import { Hero, Statement } from '../components/landing/Opening';
import Showcase from '../components/landing/Showcase';
import Stage from '../components/landing/Stage';
import Tools from '../components/landing/Tools';
import TryIt from '../components/landing/TryIt';
import { useTheme } from '../contexts/ThemeContext';
import { usePageTitle } from '../hooks/usePageTitle';

const Landing: React.FC = () => {
  usePageTitle();
  const { theme } = useTheme();
  const appTheme = useRef(theme);
  appTheme.current = theme;

  // This page is always dark. The visitor's own theme returns with the app.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = 'dark';
    return () => {
      root.dataset.theme = appTheme.current;
    };
  }, [theme]);

  // Eased scrolling. Touch devices and reduced motion keep the native feel.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.11, prevent: (node) => node.closest('[role="dialog"]') !== null });
    return () => lenis.destroy();
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="overflow-x-clip bg-night text-moon">
          <a href="#main" className="cta-light fixed left-4 top-3 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
          <LandingNav />
          <Stage>
            <main id="main">
              <Hero />
              <Statement />
              <HowItWorks />
              <TryIt />
              <Showcase />
              <Tools />
              <Facts />
              <Reviews />
              <Questions />
              <Finale />
            </main>
            <Footer />
          </Stage>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
};

export default Landing;
