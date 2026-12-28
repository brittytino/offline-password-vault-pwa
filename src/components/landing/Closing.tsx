import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import Aos from '../Aos';
import Clem from '../brand/Clem';
import Logo from '../brand/Logo';
import { VaultButton } from './LandingNav';
import { pose, useStage } from './stageContext';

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
  { value: 600000, unit: '', text: 'rounds of stretching for every password guess' },
  { value: 8, unit: '', text: 'security checks, run on your device' },
  { value: 0, unit: '', text: 'accounts to create' },
];

export const Facts: React.FC = () => (
  <section aria-label="In numbers" className="relative z-20 pb-28 lg:pb-40">
    <dl className="wrap grid gap-x-8 border-t border-night-line sm:grid-cols-2 lg:grid-cols-[1fr_1.45fr_.65fr_.65fr]">
      {FACTS.map((fact, i) => (
        <Aos key={fact.text} order={i} className="flex flex-col-reverse justify-end border-b border-night-line py-8 lg:border-b-0 lg:py-12">
          <dt className="mt-3 max-w-[13rem] text-haze">{fact.text}</dt>
          <dd className="font-display text-6xl font-medium tabular-nums tracking-[-.05em] xl:text-7xl"><Count to={fact.value} />{fact.unit}</dd>
        </Aos>
      ))}
    </dl>
  </section>
);

/**
 * Playful by design: there are no customer quotes to print yet, and invented
 * people would be dishonest. Swap in real testimonials when you have them.
 */
const REVIEWS = [
  [
    { quote: 'I used to live on a sticky note. I have my own encryption now.', who: 'The Wi-Fi password' },
    { quote: 'Nobody has said me out loud in months.', who: 'Card ending 4417' },
    { quote: 'I was on eleven different sites. We have all moved on.', who: 'Fluffy2009!' },
    { quote: 'Dark, quiet, no visitors. Five stars.', who: 'The alarm code' },
  ],
  [
    { quote: 'I am 64 characters long and finally among equals.', who: 'xK9$vR…' },
    { quote: 'They went on a plane. I opened anyway.', who: 'Hotel safe PIN' },
    { quote: 'Before this I was a photo in the camera roll.', who: 'Passport number' },
    { quote: 'Clem has never once asked what I am for.', who: 'A mysterious note' },
  ],
];

export const Reviews: React.FC = () => (
  <section aria-labelledby="reviews" className="relative z-20 overflow-hidden pb-28 lg:pb-40">
    <Aos effect="blur" className="wrap mb-12">
      <h2 id="reviews" className="h-section">Reviews from the inside.</h2>
      <p className="mt-5 text-lg text-haze">We asked the residents. They are passwords, so weigh their opinions accordingly.</p>
    </Aos>
    <div className="space-y-4">
      {REVIEWS.map((row, r) => (
        <div key={r} className="group flex w-max motion-reduce:w-auto motion-reduce:overflow-x-auto" tabIndex={0} role="group" aria-label={`Reviews, row ${r + 1}`}>
          <div
            className="flex group-hover:![animation-play-state:paused] group-focus:![animation-play-state:paused]"
            style={{ animation: `marquee ${r ? 62 : 52}s linear infinite ${r ? 'reverse' : ''}` }}
          >
            {/* Four copies: the loop shifts by half, and two copies always fill the screen. */}
            {[0, 1, 2, 3].map((copy) => (
              <ul key={copy} aria-hidden={copy > 0} className={`flex shrink-0 gap-4 pr-4 ${copy > 0 ? 'motion-reduce:hidden' : ''}`}>
                {row.map((review) => (
                  <li key={review.who} className="w-[21rem] shrink-0 rounded-3xl border border-night-line bg-night-2 p-7 transition-colors duration-300 hover:border-shell sm:w-[25rem]">
                    <figure className="flex h-full flex-col justify-between gap-6">
                      <blockquote className="text-xl font-medium leading-snug tracking-tight sm:text-2xl">“{review.quote}”</blockquote>
                      <figcaption className="font-mono text-sm text-shell-light">{review.who}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

const QUESTIONS = [
  {
    q: 'What happens if I forget my master password?',
    a: 'Use your recovery phrase: twelve words you are given during setup. They let you choose a new password, and your items stay as they are. We never see the phrase, so if you lose both, nobody can open the vault.',
  },
  {
    q: 'Does anything ever leave my device?',
    a: 'No. Your items, passwords and recovery words stay in this browser. A backup or an emergency file leaves only when you save one and hand it on yourself, and both are encrypted.',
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

export const Questions: React.FC = () => (
  <section id="questions" {...pose([0, -1.3, 0.5, 0, 0], [0, -1.3, 0.4, 0, 0], 'sleep')} className="relative z-20 pb-10">
    <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr]">
      <Aos effect="blur"><h2 className="h-section">Ask it anything.</h2></Aos>
      <div className="border-t border-night-line">
        {QUESTIONS.map(({ q, a }, i) => (
          <Aos key={q} order={i} className="border-b border-night-line">
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-xl font-medium tracking-tight transition-colors hover:text-shell-light [&::-webkit-details-marker]:hidden">
                {q}
                <Plus className="h-5 w-5 shrink-0 text-shell transition-transform duration-500 ease-out group-open:rotate-[135deg]" aria-hidden="true" />
              </summary>
              <p className="fade-in max-w-prose pb-7 text-lg leading-relaxed text-haze">{a}</p>
            </details>
          </Aos>
        ))}
      </div>
    </div>
  </section>
);

const FOOTER = [
  { title: 'Explore', links: [['How it works', '#how'], ['The app', '#app'], ['Tools', '#tools'], ['Questions', '#questions']] },
  { title: 'Your vault', links: [['Unlock', '/unlock'], ['Vault', '/vault'], ['Notes', '/secure-notes'], ['Backup & restore', '/data-backup']] },
];

export const Finale: React.FC = () => {
  const { live, setMood, scene } = useStage();
  const wake = () => {
    setMood('happy');
    scene()?.jump();
  };
  return (
    <section data-pearls {...pose([0, -0.33, 0.95, 0, 0.12], [0, -0.24, 0.66, 0, 0.12], 'sleep')} className="relative flex h-svh min-h-[42rem] flex-col items-center overflow-hidden pt-32 text-center">
      <div aria-hidden="true" className="absolute bottom-[-10%] left-1/2 h-[80vmin] w-[130vmin] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(98_70_234/.5),transparent)]" />
      <div className="wrap relative z-20">
        <Aos effect="blur"><h2 className="font-display text-[clamp(3rem,8.5vw,8.5rem)] font-medium leading-[.92] tracking-[-.055em]">Clem won't tell.</h2></Aos>
        <Aos order={2}><p className="mx-auto mt-6 max-w-md text-lg text-haze">It takes about a minute, and there's nothing to sign up for.</p></Aos>
        <Aos order={3} className="mt-8" onPointerEnter={wake} onPointerLeave={() => setMood(null)} onFocus={wake} onBlur={() => setMood(null)}>
          <VaultButton />
        </Aos>
        {!live && <Clem mood="sleep" className="mx-auto mt-8 w-64" />}
      </div>
    </section>
  );
};

export const Footer: React.FC = () => (
  <footer className="relative z-20 border-t border-night-line bg-night-2">
    <div className="wrap grid gap-10 py-14 sm:grid-cols-[1.8fr_1fr_1fr]">
      <div>
        <Logo />
        <p className="mt-3 max-w-xs text-haze">An offline vault for passwords, notes and cards, guarded by a clam.</p>
      </div>
      {FOOTER.map((group) => (
        <nav key={group.title} aria-label={group.title}>
          <h3 className="mb-3 font-medium">{group.title}</h3>
          <ul className="space-y-1">
            {group.links.map(([label, to]) => {
              const className = 'inline-block py-1 text-haze transition-colors hover:text-moon';
              return <li key={to}>{to.startsWith('#') ? <a href={to} className={className}>{label}</a> : <Link to={to} className={className}>{label}</Link>}</li>;
            })}
          </ul>
        </nav>
      ))}
    </div>
    <p className="wrap border-t border-night-line py-6 text-sm text-haze">© {new Date().getFullYear()} SecureVault. Made by <a href="https://tinobritty.in" className="underline underline-offset-4 hover:text-moon">Tino Britty</a>.</p>
  </footer>
);
