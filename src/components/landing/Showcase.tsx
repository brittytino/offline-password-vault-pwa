import React, { useEffect, useRef, useState } from 'react';
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Aos from '../Aos';
import { pose } from './stageContext';

const VIEWS = [
  { id: 'dashboard', label: 'Everything at a glance', note: 'What you have, how healthy it is, and what to do next.' },
  { id: 'vault', label: 'One searchable list', note: 'Passwords and cards, copied in a click.' },
  { id: 'generator', label: 'Passwords that hold up', note: 'Up to 64 random characters, scored as you go.' },
  { id: 'security', label: 'An honest check-up', note: 'Finds the weak, the reused and the overdue.' },
];

const Shot: React.FC<{ view: (typeof VIEWS)[number] }> = ({ view }) => (
  <figure className="w-[84vw] shrink-0 snap-center sm:w-[70vw] lg:w-[min(64vw,98vh)]">
    <div className="overflow-hidden rounded-2xl border border-night-line bg-night-2 shadow-[0_40px_120px_-30px_rgb(98_70_234/.5)] lg:rounded-3xl">
      <picture>
        <source media="(max-width: 639px)" srcSet={`/shots/${view.id}-dark-sm.webp`} />
        <img src={`/shots/${view.id}-dark.webp`} alt={`SecureVault ${view.id} screen with example data`} width={1280} height={800} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover object-top sm:aspect-[8/5]" />
      </picture>
    </div>
    <figcaption className="mt-5 flex flex-col gap-x-4 sm:flex-row sm:items-baseline">
      <span className="text-xl font-medium">{view.label}</span>
      <span className="text-haze">{view.note}</span>
    </figcaption>
  </figure>
);

/** Screenshots of the running app. Scrolling down slides them sideways. */
const Showcase: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0.04, 0.96], [0, -travel]);

  useEffect(() => {
    const el = track.current!;
    const fit = new ResizeObserver(() => setTravel(Math.max(0, el.scrollWidth - window.innerWidth)));
    fit.observe(el);
    return () => fit.disconnect();
  }, []);

  const heading = <Aos effect="blur" className="wrap"><h2 className="h-section">A quiet place for loud secrets.</h2></Aos>;
  const offstage = pose([1.2, -0.1, 0.5, -0.8, 0], [0, -1.3, 0.4, 0, 0], 'peek');

  if (reduced) {
    return (
      <section id="app" {...offstage} className="py-24">
        {heading}
        <div ref={track} tabIndex={0} role="group" aria-label="App screenshots" className="mt-10 flex snap-x gap-6 overflow-x-auto px-5 pb-6 sm:px-10">
          {VIEWS.map((view) => <Shot key={view.id} view={view} />)}
        </div>
      </section>
    );
  }
  return (
    <section ref={ref} id="app" {...offstage} className="relative h-[380vh]">
      <div className="sticky top-0 z-20 flex h-svh flex-col justify-center gap-6 overflow-hidden pt-20 lg:gap-9">
        {heading}
        <m.div ref={track} style={{ x }} className="flex w-max gap-6 px-5 sm:px-10 lg:gap-10 xl:px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
          {VIEWS.map((view) => <Shot key={view.id} view={view} />)}
        </m.div>
      </div>
    </section>
  );
};

export default Showcase;
