import React from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import Descent from '../components/landing/Descent';
import Hero from '../components/landing/Hero';
import LandingNav from '../components/landing/LandingNav';
import Seabed from '../components/landing/Seabed';
import Showcase from '../components/landing/Showcase';
import Tools from '../components/landing/Tools';
import { usePageTitle } from '../hooks/usePageTitle';

/** One long descent: bright surface at the top, seabed at the bottom. */
const Landing: React.FC = () => {
  usePageTitle();
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a href="#main" className="btn btn-primary fixed left-4 top-3 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <LandingNav />
        <main id="main">
          <Hero />
          <Showcase />
          <Tools />
          <Descent />
          <Seabed />
        </main>
      </MotionConfig>
    </LazyMotion>
  );
};

export default Landing;
