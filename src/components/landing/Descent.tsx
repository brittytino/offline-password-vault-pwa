import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, m, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Laptop, KeyRound } from 'lucide-react';
import Clem, { type ClemMood } from '../brand/Clem';
import { Reveal } from './motion';

const STEPS: { title: string; text: string; mood: ClemMood }[] = [
  {
    title: 'You choose one password',
    text: 'Your browser stretches it through 100,000 rounds of PBKDF2 and turns it into a 256-bit key. The password itself is never sent anywhere.',
    mood: 'open',
  },
  {
    title: 'Clem clamps down',
    text: 'Every item is encrypted with AES-256-GCM before it is saved, each one with its own random starting value.',
    mood: 'shut',
  },
  {
    title: 'And it stays right there',
    text: 'The encrypted items live in this browser’s storage, on this device. No SecureVault server holds a copy, because there isn’t one.',
    mood: 'sleep',
  },
];

const Step: React.FC<{ index: number; active: boolean; onEnter: (index: number) => void }> = ({ index, active, onEnter }) => {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: '-50% 0px -50% 0px' });
  useEffect(() => {
    if (inView) onEnter(index);
  }, [inView, index, onEnter]);
  return (
    <li ref={ref} className="flex min-h-[48vh] flex-col justify-center lg:min-h-[72vh]">
      <div className={`transition-opacity duration-500 ${active ? '' : 'lg:opacity-45'}`}>
        <h3 className="text-3xl font-bold sm:text-4xl">{STEPS[index].title}</h3>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-mist">{STEPS[index].text}</p>
      </div>
    </li>
  );
};

/** What each step adds around Clem. */
const Prop: React.FC<{ step: number }> = ({ step }) => (
  <AnimatePresence mode="wait">
    <m.div
      key={step}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="flex h-12 items-center justify-center gap-2.5 font-mono text-sm text-foam sm:text-base"
      aria-hidden="true"
    >
      {step === 0 && (
        <>
          {Array.from({ length: 9 }, (_, i) => (
            <m.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1 + i * 0.05, type: 'spring', stiffness: 500, damping: 18 }} className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-white to-[#B9C6FF]" />
          ))}
          <KeyRound className="ml-2 h-6 w-6 text-shell" />
        </>
      )}
      {step === 1 && <span>vK3x/9Qm+Ty0…rL8w==</span>}
      {step === 2 && <><Laptop className="h-6 w-6 text-shell" /> this device only</>}
    </m.div>
  </AnimatePresence>
);

const HowItWorks: React.FC = () => {
  const [step, setStep] = useState(0);
  return (
    <div id="how" className="wrap scroll-mt-0 pt-10">
      <Reveal><h2 className="h-section max-w-3xl">Down here, nobody's listening.</h2></Reveal>
      <div className="grid lg:grid-cols-2 lg:gap-16">
        <div className="sticky top-[4.5rem] z-10 -mx-5 self-start sm:-mx-8 lg:mx-0 bg-gradient-to-b from-deep from-85% to-transparent pb-6 pt-8 lg:order-2 lg:flex lg:h-[calc(100vh-4.5rem)] lg:flex-col lg:items-center lg:justify-center lg:bg-none lg:py-0">
          <Clem mood={STEPS[step].mood} watch={step === 0} className="mx-auto w-40 text-foam sm:w-52 lg:w-80" />
          <div className="mt-4 lg:mt-8"><Prop step={step} /></div>
        </div>
        <ol className="lg:order-1">
          {STEPS.map((item, i) => <Step key={item.title} index={i} active={i === step} onEnter={setStep} />)}
        </ol>
      </div>
    </div>
  );
};

const Count: React.FC<{ to: number }> = ({ to }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!inView || reduced || !el) return;
    const run = animate(0, to, { duration: 1.3, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => { el.textContent = Math.round(v).toLocaleString('en'); } });
    return () => run.stop();
  }, [inView, reduced, to]);
  return <span ref={ref}>{to.toLocaleString('en')}</span>;
};

/** Properties of the product, checked against the code. Not usage numbers. */
const FACTS = [
  { value: 256, unit: '-bit', text: 'keys for every item, using AES-GCM' },
  { value: 100000, unit: '', text: 'rounds between your password and your key' },
  { value: 8, unit: '', text: 'security checks, run on your device' },
  { value: 0, unit: '', text: 'accounts to create' },
];

const Facts: React.FC = () => (
  <dl className="wrap grid gap-x-12 gap-y-12 py-24 sm:grid-cols-2 lg:grid-cols-[1fr_1.5fr_.7fr_.7fr] lg:py-36">
    {FACTS.map((fact, i) => (
      <Reveal key={fact.text} order={i} className="flex flex-col-reverse justify-end">
        <dt className="mt-3 max-w-[14rem] text-mist">{fact.text}</dt>
        <dd className="font-display text-6xl font-bold tabular-nums tracking-tight text-white xl:text-7xl"><Count to={fact.value} />{fact.unit}</dd>
      </Reveal>
    ))}
  </dl>
);

/**
 * Playful by design: there are no customer quotes to print yet, and invented
 * people would be dishonest. Swap in real testimonials when you have them.
 */
const REVIEWS = [
  { quote: 'I used to live on a sticky note under the keyboard. I have my own encryption now.', who: 'The Wi-Fi password', tilt: '-rotate-1' },
  { quote: 'Nobody has said me out loud in months.', who: 'Card number ending 4417', tilt: 'rotate-1 lg:mt-14' },
  { quote: 'Turns out I was being used on eleven different sites. We have all moved on.', who: 'Fluffy2009!', tilt: '-rotate-[.5deg] lg:mt-4' },
];

const Reviews: React.FC = () => (
  <div className="wrap py-16">
    <Reveal className="mb-12 max-w-2xl">
      <h2 className="h-section">Reviews from the inside.</h2>
      <p className="mt-5 text-lg text-mist">We asked a few of the residents. They are passwords, so weigh their opinions accordingly.</p>
    </Reveal>
    <ul className="grid gap-5 lg:grid-cols-3">
      {REVIEWS.map((review, i) => (
        <Reveal as="li" key={review.who} order={i}>
          <figure className={`${review.tilt} rounded-[1.75rem] bg-shell p-7 text-[#3A0A1A] transition-transform duration-300 ease-out hover:-translate-y-1.5 hover:rotate-0`}>
            <blockquote className="font-display text-2xl font-bold leading-snug">“{review.quote}”</blockquote>
            <figcaption className="mt-6 font-mono text-sm font-medium">{review.who}</figcaption>
          </figure>
        </Reveal>
      ))}
    </ul>
  </div>
);

const Bubbles: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
    {[8, 21, 47, 66, 83, 94].map((left, i) => (
      <span
        key={left}
        className="absolute rounded-full border border-foam/50"
        style={{ left: `${left}%`, top: `${22 + ((i * 29) % 70)}%`, width: 6 + (i % 3) * 5, height: 6 + (i % 3) * 5, animation: `rise ${11 + i * 2}s linear ${i * 1.7}s infinite both` }}
      />
    ))}
  </div>
);

/** The drop-off. Clem sinks through it, shut tight, as you scroll. */
const Dive: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['90%', '90%'] : ['-10%', '230%']);
  const rotate = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-22, 20]);
  return (
    <div ref={ref} aria-hidden="true" className="relative h-[60vh] overflow-hidden bg-gradient-to-b from-[#B4C8F6] via-[#4059C9] to-deep dark:from-[#0E1440] dark:via-[#0E1440]">
      <m.div style={{ y, rotate }} className="absolute left-1/2 top-0 -ml-14 w-28 sm:-ml-16 sm:w-32">
        <Clem mood="shut" />
        {[0, 1, 2].map((i) => (
          <span key={i} className="absolute rounded-full border-2 border-white/60" style={{ left: `${38 + i * 14}%`, top: `${-8 - i * 16}%`, width: 8 + i * 4, height: 8 + i * 4 }} />
        ))}
      </m.div>
    </div>
  );
};

/** The dark half of the page: from the drop-off down to the reviews. */
const Descent: React.FC = () => (
  <>
    <Dive />
    <section id="deep" className="relative bg-gradient-to-b from-deep from-60% to-deep-3 text-foam">
      <Bubbles />
      <div className="relative">
        <HowItWorks />
        <Facts />
        <Reviews />
      </div>
    </section>
  </>
);

export default Descent;
