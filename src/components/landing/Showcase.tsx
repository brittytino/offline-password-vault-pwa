import React, { useRef, useState } from 'react';
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';
import { Reveal } from './motion';

const VIEWS = [
  { id: 'vault', label: 'Vault', note: 'Passwords, cards and everything else in one searchable list.' },
  { id: 'notes', label: 'Notes', note: 'Longer secrets, with tags so you can find them again.' },
  { id: 'generator', label: 'Generator', note: 'Up to 64 random characters, scored as you go.' },
  { id: 'security', label: 'Security check', note: 'Finds weak, reused and ageing passwords.' },
];

/** Screenshots of the running app, in whichever theme the visitor is using. */
const Showcase: React.FC = () => {
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 16, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0.92, 1]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + VIEWS.length) % VIEWS.length;
    setActive(next);
    document.getElementById(`tab-${VIEWS[next].id}`)?.focus();
  };

  return (
    <section id="app" className="bg-[#DCE8FC] pb-24 pt-20 dark:bg-[#111843] lg:pb-32 lg:pt-28">
      <div className="wrap">
        <Reveal className="mb-10 max-w-2xl">
          <h2 className="h-section">A quiet place for loud secrets.</h2>
        </Reveal>

        <div role="tablist" aria-label="App screens" onKeyDown={onKeyDown} className="-mx-5 mb-6 flex gap-1 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
          {VIEWS.map((view, i) => (
            <button
              key={view.id}
              id={`tab-${view.id}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls="app-screen"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`shrink-0 rounded-xl px-4 py-2.5 font-semibold transition-colors duration-200 ${
                i === active ? 'bg-neutral text-neutral-content' : 'text-base-content/80 hover:bg-base-100/70'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>

        <div ref={ref} style={{ perspective: 1400 }}>
          <m.div
            id="app-screen"
            role="tabpanel"
            aria-labelledby={`tab-${VIEWS[active].id}`}
            style={{ rotateX, scale, transformOrigin: '50% 100%' }}
            className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-base-300 bg-base-200 shadow-lift sm:aspect-[8/5] sm:rounded-3xl"
          >
            <picture key={`${VIEWS[active].id}-${theme}`}>
              <source media="(max-width: 639px)" srcSet={`/shots/${VIEWS[active].id}-${theme}-sm.webp`} />
              <img
                src={`/shots/${VIEWS[active].id}-${theme}.webp`}
                alt={`SecureVault ${VIEWS[active].label.toLowerCase()} screen with example data`}
                width={1280}
                height={800}
                loading="lazy"
                decoding="async"
                className="h-full w-full animate-[fade_.35s_ease-out] object-cover object-top"
              />
            </picture>
          </m.div>
        </div>
        <p className="mt-6 text-lg text-base-content/80" aria-live="polite">{VIEWS[active].note}</p>
      </div>
    </section>
  );
};

export default Showcase;
