import React, { useRef, useState, useEffect } from 'react';
import { m, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import Clem, { type ClemMood } from '../brand/Clem';
import { pose, useStage } from './stageContext';

const STEPS: { title: string; text: string; mood: ClemMood }[] = [
  {
    title: 'You pick one password.',
    text: 'It is stretched through 600,000 rounds of PBKDF2 to lock your vault’s own random key. Neither is stored in readable form.',
    mood: 'open',
  },
  {
    title: 'Clem clamps down.',
    text: 'Every item is encrypted with AES-256-GCM before it is saved, each with its own random starting value.',
    mood: 'shut',
  },
  {
    title: 'And it stays put.',
    text: 'The sealed items live in this browser’s storage, on this device. There is no copy anywhere else unless you make one.',
    mood: 'sleep',
  },
];

/** Decorative noise in the style of real ciphertext. */
const CIPHER = Array.from({ length: 26 }, (_, row) =>
  Array.from({ length: 120 }, (_, i) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'[(row * 37 + i * i * 7 + i * 13) % 64]).join('')
).join('\n');

/** A pinned scene. Scrolling turns the pages while Clem acts them out. */
const HowItWorks: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [inside, setInside] = useState(false);
  const { live, setMood } = useStage();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const wall = useTransform(scrollYProgress, [0.28, 0.42, 0.62, 0.74], [0, 1, 1, 0]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    setStep(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)));
    setInside(p > 0 && p < 1);
  });
  useEffect(() => {
    setMood(inside ? STEPS[step].mood : null);
    return () => setMood(null);
  }, [step, inside, setMood]);

  return (
    <section ref={ref} id="how" {...pose([0.2, -0.04, 1.15, -0.22, 0.12], [0, 0.17, 0.72, 0, 0.12], 'open')} className="relative h-[340vh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <m.pre
          aria-hidden="true"
          style={{ opacity: wall }}
          className="absolute inset-0 z-0 select-none overflow-hidden whitespace-pre font-mono text-lg leading-10 lg:[mask-image:radial-gradient(ellipse_at_75%_48%,black,transparent_42%)] text-shell/50 [mask-image:radial-gradient(ellipse_at_50%_30%,black,transparent_70%)]"
        >
          {CIPHER}
        </m.pre>
        <div className="wrap relative z-20 flex h-full flex-col justify-end pb-14 lg:justify-center lg:pb-0">
          {!live && <Clem mood={STEPS[step].mood} className="mx-auto mb-6 w-52 lg:absolute lg:right-24 lg:w-96" />}
          <ol className="grid max-w-md">
            {STEPS.map((item, i) => (
              <li
                key={item.title}
                className={`col-start-1 row-start-1 transition duration-700 ease-out ${
                  i === step ? '' : `pointer-events-none opacity-0 blur-md ${i < step ? '-translate-y-10' : 'translate-y-10'}`
                }`}
              >
                <h2 className="font-display text-[clamp(2.4rem,5vw,4.5rem)] font-medium leading-[.98] tracking-[-.045em]">{item.title}</h2>
                <p className="mt-5 text-lg leading-relaxed text-haze">{item.text}</p>
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="mt-10 flex gap-2">
            {STEPS.map((item, i) => (
              <span key={item.title} className={`h-1 rounded-full transition-all duration-700 ease-out ${i === step ? 'w-14 bg-moon' : 'w-6 bg-white/25'}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
