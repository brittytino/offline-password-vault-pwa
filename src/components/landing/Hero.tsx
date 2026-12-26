import React, { useRef, useState } from 'react';
import { AnimatePresence, m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { decryptData, encryptData, generateEncryptionKey } from '../../utils/crypto';
import Clem, { type ClemMood } from '../brand/Clem';
import { VaultButton } from './LandingNav';

type Phase = 'idle' | 'eating' | 'sealed' | 'returned';

const EXAMPLE = 'I still sleep with a nightlight';
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Feed Clem a secret. It is encrypted for real, with the vault's own crypto code. */
const FeedClem: React.FC = () => {
  const reduced = useReducedMotion();
  const [secret, setSecret] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [pearls, setPearls] = useState(0);
  const [cipher, setCipher] = useState('');
  const [failed, setFailed] = useState(false);
  const sealed = useRef<{ ciphertext: string; iv: string; key: CryptoKey } | null>(null);

  const feed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === 'eating') return;
    setFailed(false);
    const text = secret.trim() || EXAMPLE;
    setPearls(Math.min(text.length, 14));
    setPhase('eating');
    try {
      const key = await generateEncryptionKey();
      const result = await encryptData(text, key);
      sealed.current = { ...result, key };
      await wait(reduced ? 0 : 1150);
      setCipher(result.ciphertext);
      setSecret('');
      setPhase('sealed');
    } catch {
      setFailed(true);
      setPhase('idle');
    }
  };

  const giveBack = async () => {
    if (!sealed.current) return;
    const { ciphertext, iv, key } = sealed.current;
    setSecret(await decryptData(ciphertext, iv, key));
    setPhase('returned');
  };

  const mood: ClemMood = failed ? 'worried' : phase === 'sealed' ? 'shut' : phase === 'returned' ? 'happy' : 'open';

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative mx-auto w-[min(76vw,21rem)] lg:w-[24rem]">
        <div className="bob">
          <Clem mood={mood} watch={phase === 'idle' || phase === 'returned'} look={phase === 'eating' ? [0, 1] : undefined} className="w-full" label="Clem, a pink clam and the SecureVault mascot" />
        </div>
        <AnimatePresence>
          {phase === 'eating' &&
            !reduced &&
            Array.from({ length: pearls }, (_, i) => (
              <m.span
                key={i}
                aria-hidden="true"
                className="absolute left-1/2 top-full h-4 w-4 rounded-full bg-gradient-to-br from-white to-[#C9D3FF] shadow-[0_2px_6px_rgb(16_24_58/.25)]"
                initial={{ x: (i - pearls / 2) * 20, y: 34, scale: 0, opacity: 1 }}
                animate={{ x: [(i - pearls / 2) * 20, (i - pearls / 2) * 14, -8], y: [34, -40 - (i % 3) * 22, -165], scale: [0, 1, 0.5], opacity: [1, 1, 0] }}
                transition={{ duration: 0.75, delay: i * 0.03, times: [0, 0.45, 1], ease: 'easeInOut' }}
              />
            ))}
        </AnimatePresence>
      </div>

      <div className="relative z-10 -mt-2 min-h-[8.75rem] rounded-3xl bg-base-100 p-4 shadow-lift sm:p-5" aria-live="polite">
        {phase === 'sealed' ? (
          <div className="fade-in">
            <p className="font-semibold">Sealed. This is all that's left to see:</p>
            <p className="mt-1.5 line-clamp-2 break-all font-mono text-sm leading-relaxed text-base-content/75">{cipher}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn btn-primary btn-sm h-10" onClick={giveBack}>Ask for it back</button>
              <button type="button" className="btn btn-ghost btn-sm h-10" onClick={() => setPhase('idle')}>Try another</button>
            </div>
          </div>
        ) : (
          <form onSubmit={feed}>
            <label htmlFor="secret" className="mb-2 block font-semibold">
              {failed ? "This browser couldn't encrypt that. Try over HTTPS." : phase === 'returned' ? 'Here you go, good as new.' : 'Tell Clem a secret'}
            </label>
            <div className="flex gap-2">
              <input
                id="secret"
                type="text"
                autoComplete="off"
                maxLength={120}
                placeholder={EXAMPLE}
                className="field h-12"
                value={secret}
                onChange={(e) => {
                  setSecret(e.target.value);
                  if (phase === 'returned') setPhase('idle');
                }}
                readOnly={phase === 'eating'}
              />
              <button type="submit" className="btn btn-secondary" aria-disabled={phase === 'eating'}>Seal it</button>
            </div>
            <p className="mt-2 text-sm text-base-content/70">Really encrypted, right here in the page. Nothing is sent or saved.</p>
          </form>
        )}
      </div>
    </div>
  );
};

const WAVE = 'M0 40C120 10 240 10 360 40S600 70 720 40 960 10 1080 40 1320 70 1440 40V120H0Z';
const Wave: React.FC<{ className: string; seconds: number }> = ({ className, seconds }) => (
  <svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" className={`wave absolute bottom-0 left-0 h-24 ${className}`} style={{ '--t': `${seconds}s` } as React.CSSProperties}>
    <path d={WAVE} transform="scale(.5 1)" fill="currentColor" />
    <path d={WAVE} transform="translate(720) scale(.5 1)" fill="currentColor" />
  </svg>
);

const Hero: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -60]);
  // On small screens the demo card sits right above the waves, so it stays put.
  const clemY = useTransform(scrollYProgress, [0, 1], [0, reduced || window.innerWidth < 1024 ? 0 : 110]);

  return (
    <section ref={ref} id="surface" className="relative -mt-[4.5rem] overflow-hidden pb-32 pt-[6.5rem] lg:pb-40 lg:pt-[8.5rem]">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
        <m.div style={{ y: copyY }} className="stagger text-center lg:text-left">
          <h1 className="font-display text-[clamp(3rem,8.2vw,5.75rem)] font-extrabold leading-[.95] tracking-[-.03em]">
            The vault that keeps its mouth shut.
          </h1>
          <p style={{ '--i': 3 } as React.CSSProperties} className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-base-content/80 sm:text-xl lg:mx-0">
            SecureVault encrypts your passwords, notes and cards in your browser and keeps them on your own device. No account, no sync, no signal needed.
          </p>
          <div style={{ '--i': 6 } as React.CSSProperties} className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <VaultButton />
            <a href="#how" className="btn btn-ghost cta">See how it works</a>
          </div>
        </m.div>
        <m.div style={{ y: clemY }}><FeedClem /></m.div>
      </div>
      <Wave seconds={26} className="text-[#C9DAFA] dark:text-[#18205A]" />
      <Wave seconds={17} className="!h-16 text-[#DCE8FC] dark:text-[#111843]" />
    </section>
  );
};

export default Hero;
