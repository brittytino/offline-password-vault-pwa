import React, { useRef } from 'react';
import { type MotionValue, m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Clem from '../brand/Clem';
import { VaultButton } from './LandingNav';
import { pose, useStage } from './stageContext';

/** Split into words that rise one by one. Screen readers get the plain sentence. */
const Words: React.FC<{ text: string; from?: number }> = ({ text, from = 0 }) => (
  <>
    {text.split(' ').map((word, i) => (
      <React.Fragment key={i}>
        <span><span style={{ '--i': from + i } as React.CSSProperties}>{word}</span></span>{' '}
      </React.Fragment>
    ))}
  </>
);

/** Light falling through water. */
const Rays: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute left-1/2 top-[58%] h-[70vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(98_70_234/.42),transparent)]" />
    {[[18, 14, 0, 7], [36, -6, -3, 5], [55, 8, -5, 9], [74, -14, -1.5, 6]].map(([left, r, delay, width]) => (
      <span
        key={left}
        className="absolute -top-[20%] h-[120%] origin-top bg-gradient-to-b from-shell/20 to-transparent blur-2xl"
        style={{ left: `${left}%`, width: `${width}vw`, '--r': `${r}deg`, animation: `ray 11s ease-in-out ${delay}s infinite` } as React.CSSProperties}
      />
    ))}
  </div>
);

export const Hero: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const { live } = useStage();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -160]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, reduced ? 1 : 0]);

  return (
    <section
      ref={ref}
      id="top"
      data-pearls
      {...pose([0, -0.31, 0.95, 0, 0.1], [0, -0.05, 0.62, 0, 0.1], 'open')}
      className="relative flex h-svh min-h-[42rem] flex-col overflow-hidden pt-28 sm:pt-32"
    >
      <Rays />
      {/* Behind the canvas, so Clem can rise in front of the words. */}
      <m.div style={{ y, opacity }} className="wrap relative z-0 text-center">
        <h1 className="words font-display text-[clamp(3.1rem,min(8.6vw,15.5vh),9.5rem)] font-medium leading-[.92] tracking-[-.055em]">
          <Words text="The vault that keeps" />
          <br className="hidden sm:block" />
          <Words text="its mouth shut." from={4} />
        </h1>
      </m.div>
      {!live && <Clem mood="open" className="mx-auto mt-6 w-56 lg:w-80" />}
      <m.div style={{ opacity }} className="wrap relative z-20 mt-auto flex flex-col items-center gap-6 pb-10 text-center lg:flex-row lg:items-end lg:justify-between lg:pb-12 lg:text-left">
        <p className="fade-in max-w-sm text-lg leading-relaxed text-haze [animation-delay:.6s] [animation-fill-mode:both]">
          Passwords, notes and cards, encrypted in your browser and kept on your own device. No account. No signal needed.
        </p>
        <div className="fade-in flex flex-wrap justify-center gap-2.5 [animation-delay:.75s] [animation-fill-mode:both]">
          <VaultButton />
          <a href="#try" className="cta-line cta">Tell Clem a secret</a>
        </div>
      </m.div>
    </section>
  );
};

const STATEMENT = "Most vaults ask you to trust their server. This one doesn't have a server. What you save is sealed in this browser, stays on this device, and opens with one password.";

const Word: React.FC<{ progress: MotionValue<number>; range: [number, number]; children: string }> = ({ progress, range, children }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <m.span style={{ opacity }}>{children} </m.span>;
};

/** One thought, lit word by word as you scroll through it. */
export const Statement: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] });
  const words = STATEMENT.split(' ');
  return (
    <section {...pose([0.33, 0.02, 0.62, -0.5, 0.05], [0.2, 0.36, 0.4, -0.4, 0.05], 'peek')} className="flex min-h-[110vh] items-center py-32">
      <div className="wrap relative z-20">
        <p ref={ref} className="max-w-4xl font-display text-[clamp(1.9rem,4.4vw,4rem)] font-medium leading-[1.12] tracking-[-.035em]">
          {reduced
            ? STATEMENT
            : words.map((word, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{word}</Word>)}
        </p>
      </div>
    </section>
  );
};
