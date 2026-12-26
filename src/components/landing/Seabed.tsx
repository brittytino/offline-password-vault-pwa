import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Plus } from 'lucide-react';
import Clem from '../brand/Clem';
import Logo from '../brand/Logo';
import { VaultButton } from './LandingNav';
import { Reveal } from './motion';

const QUESTIONS = [
  {
    q: 'What happens if I forget my master password?',
    a: 'There is no way to recover it, so choose one you will remember and keep a written copy somewhere safe.',
  },
  {
    q: 'Does anything ever leave my device?',
    a: 'Your vault items do not. Two features send a message through Web3Forms, a form service: setup sends your recovery phrase, and emergency access sends the name, email address and recovery key of a contact you add.',
  },
  {
    q: 'Can I see my vault on my phone and my laptop?',
    a: 'Each browser has its own separate vault, with no sync between them. You can copy items across with a backup file.',
  },
  {
    q: 'What if I clear my browser data?',
    a: 'Clearing site data deletes the vault along with it. If you have a backup file, create a new vault and restore it there with your backup password.',
  },
  {
    q: 'Do I have to install it?',
    a: 'No. It runs in the browser tab. If you do install it from your browser’s menu, it opens in its own window like any other app.',
  },
];

const Questions: React.FC = () => (
  <div id="questions" className="wrap grid gap-10 py-24 lg:grid-cols-[1fr_1.5fr] lg:py-32">
    <Reveal><h2 className="h-section">Ask it anything.</h2></Reveal>
    <Reveal order={1} className="divide-y divide-deep-line border-y border-deep-line">
      {QUESTIONS.map(({ q, a }) => (
        <details key={q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold transition-colors hover:text-shell [&::-webkit-details-marker]:hidden">
            {q}
            <Plus className="h-5 w-5 shrink-0 text-shell transition-transform duration-300 ease-out group-open:rotate-45" aria-hidden="true" />
          </summary>
          <p className="fade-in max-w-prose pb-6 leading-relaxed text-mist">{a}</p>
        </details>
      ))}
    </Reveal>
  </div>
);

const Kelp: React.FC<{ className: string; delay: number }> = ({ className, delay }) => (
  <svg viewBox="0 0 60 260" aria-hidden="true" className={`absolute bottom-0 origin-bottom ${className}`} style={{ animation: `sway 7s ease-in-out ${delay}s infinite` }}>
    <path d="M30 260C10 210 50 170 28 120S36 40 30 6" fill="none" className="stroke-kelp" strokeWidth="7" strokeLinecap="round" />
    <path d="M27 206q-24-6-24-28 24 2 27 22M32 160q24-6 24-28-24 2-27 22M25 112q-22-8-20-30 22 4 23 24M33 66q20-6 20-26-20 2-23 20" className="fill-kelp" />
  </svg>
);

const FOOTER = [
  { title: 'Explore', links: [['The app', '#app'], ['Tools', '#tools'], ['How it works', '#how'], ['Questions', '#questions']] },
  { title: 'Your vault', links: [['Unlock', '/unlock'], ['Vault', '/vault'], ['Notes', '/secure-notes'], ['Backup & restore', '/data-backup']] },
];

const Seabed: React.FC = () => {
  const [awake, setAwake] = useState(false);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const farY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 90, 0]);

  return (
    <div className="bg-deep-3 text-foam">
      <Questions />

      <section ref={ref} className="relative overflow-hidden pt-16 text-center">
        <div className="wrap relative z-10">
          <Reveal>
            <h2 className="mx-auto max-w-3xl font-display text-[clamp(2.75rem,7vw,5rem)] font-extrabold leading-[.98] tracking-[-.025em]">Go on. Clem won't tell.</h2>
            <p className="mx-auto mt-5 max-w-md text-lg text-mist">It takes about a minute, and there's nothing to sign up for.</p>
            <div className="mt-9" onPointerEnter={() => setAwake(true)} onPointerLeave={() => setAwake(false)} onFocus={() => setAwake(true)} onBlur={() => setAwake(false)}>
              <VaultButton className="btn btn-secondary cta" />
            </div>
          </Reveal>
        </div>
        <div className="relative mt-10 h-72 sm:h-80">
          <m.svg style={{ y: farY }} viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-44 w-full">
            <path d="M0 90C220 20 420 40 640 80S1120 130 1440 40V200H0Z" className="fill-deep-2" />
          </m.svg>
          <Kelp className="left-[7%] h-56 sm:h-72" delay={0} />
          <Kelp className="left-[13%] h-36 sm:h-48" delay={-2.5} />
          <Kelp className="right-[8%] h-48 sm:h-64" delay={-1.2} />
          <Clem mood={awake ? 'happy' : 'sleep'} className="absolute bottom-6 left-1/2 w-48 -translate-x-1/2 text-foam sm:w-60" />
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 -bottom-px h-16 w-full">
            <path d="M0 50C260 0 480 10 720 34S1200 80 1440 30V120H0Z" className="fill-deep-sand" />
          </svg>
        </div>
      </section>

      <footer className="bg-deep-sand">
        <div className="wrap grid gap-10 pb-10 pt-8 sm:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-mist">An offline vault for passwords, notes and cards, guarded by a clam.</p>
          </div>
          {FOOTER.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="mb-3 font-bold">{group.title}</h3>
              <ul className="space-y-1">
                {group.links.map(([label, to]) => {
                  const className = 'inline-block py-1 text-mist transition-colors hover:text-white';
                  return <li key={to}>{to.startsWith('#') ? <a href={to} className={className}>{label}</a> : <Link to={to} className={className}>{label}</Link>}</li>;
                })}
              </ul>
            </nav>
          ))}
        </div>
        <p className="wrap border-t border-white/10 py-6 text-sm text-mist">© {new Date().getFullYear()} SecureVault. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Seabed;
