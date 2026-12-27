import React, { useEffect, useRef, useState } from 'react';
import { decryptData, encryptData, generateEncryptionKey } from '../../utils/crypto';
import Aos from '../Aos';
import Clem, { type ClemMood } from '../brand/Clem';
import { pose, useStage } from './stageContext';

type Phase = 'idle' | 'eating' | 'sealed' | 'returned' | 'failed';

const EXAMPLE = 'I still sleep with a nightlight';
const MOODS: Record<Phase, ClemMood> = { idle: 'open', eating: 'open', sealed: 'shut', returned: 'happy', failed: 'worried' };
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789+/=';
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Characters settle into place from left to right. */
const Scramble: React.FC<{ text: string }> = ({ text }) => {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(text);
    const began = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const settled = ((now - began) / 900) * text.length;
      setShown([...text].map((c, i) => (i < settled ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''));
      if (settled < text.length) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [text]);
  return <span aria-hidden="true">{shown}</span>;
};

/** Tell Clem a secret. It is encrypted for real, with the vault's own code. */
const TryIt: React.FC = () => {
  const { live, setMood, scene } = useStage();
  const [secret, setSecret] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [cipher, setCipher] = useState('');
  const sealed = useRef<{ ciphertext: string; iv: string; key: CryptoKey } | null>(null);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    // Only hold Clem's attention while this section is on screen.
    const seen = new IntersectionObserver(([entry]) => setMood(entry.isIntersecting ? MOODS[phase] : null), { rootMargin: '-35% 0px' });
    seen.observe(section.current!);
    if (phase === 'returned') scene()?.jump();
    return () => {
      seen.disconnect();
      setMood(null);
    };
  }, [phase, setMood, scene]);

  const seal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === 'eating') return;
    const text = secret.trim() || EXAMPLE;
    setPhase('eating');
    try {
      const key = await generateEncryptionKey();
      const result = await encryptData(text, key);
      sealed.current = { ...result, key };
      if (live) {
        scene()?.feed(text.length);
        await wait(1300);
      }
      setCipher(result.ciphertext);
      setSecret('');
      setPhase('sealed');
    } catch {
      setPhase('failed');
    }
  };

  const giveBack = async () => {
    const { ciphertext, iv, key } = sealed.current!;
    setSecret(await decryptData(ciphertext, iv, key));
    setPhase('returned');
  };

  return (
    <section ref={section} id="try" {...pose([-0.29, -0.06, 0.86, 0.3, 0.12], [0, 0.17, 0.62, 0, 0.12], 'open')} className="flex min-h-svh items-end py-20 lg:items-center">
      <div className="wrap relative z-20 grid lg:grid-cols-2">
        <div className="lg:col-start-2">
          {!live && <Clem mood={MOODS[phase]} className="mx-auto mb-6 w-52 lg:absolute lg:left-24 lg:top-1/2 lg:w-96 lg:-translate-y-1/2" />}
          <Aos effect="blur"><h2 className="h-section">Go on, tell Clem a secret.</h2></Aos>
          <Aos order={2} className="mt-8 min-h-[9.5rem]" aria-live="polite">
            {phase === 'sealed' ? (
              <div className="fade-in">
                <p className="text-lg text-haze">Sealed. This is all anyone else would see:</p>
                <p className="mt-3 line-clamp-2 min-h-14 break-all font-mono text-lg leading-7 text-shell-light">
                  <span className="sr-only">{cipher}</span>
                  <Scramble text={cipher} />
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button type="button" className="cta-light h-12 min-h-0 rounded-full px-6" onClick={giveBack}>Ask for it back</button>
                  <button type="button" className="cta-line h-12 min-h-0 rounded-full px-6" onClick={() => setPhase('idle')}>Try another</button>
                </div>
              </div>
            ) : (
              <form onSubmit={seal}>
                <label htmlFor="secret" className="mb-3 block text-lg text-haze">
                  {phase === 'failed' ? "This browser couldn't encrypt that. Try over HTTPS." : phase === 'returned' ? 'Here you go, good as new.' : 'Anything at all. A password, a crush, a hiding spot.'}
                </label>
                <div className="flex items-center gap-2 rounded-full border border-white/20 bg-night-2 p-1.5 pl-6 transition focus-within:border-shell focus-within:shadow-[0_0_50px_rgb(98_70_234/.45)]">
                  <input
                    id="secret"
                    type="text"
                    autoComplete="off"
                    maxLength={120}
                    placeholder={EXAMPLE}
                    className="h-12 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-haze/80"
                    value={secret}
                    onChange={(e) => {
                      setSecret(e.target.value);
                      if (phase !== 'idle') setPhase('idle');
                    }}
                    readOnly={phase === 'eating'}
                  />
                  <button type="submit" className="cta-light h-12 min-h-0 rounded-full px-6" aria-disabled={phase === 'eating'}>Seal it</button>
                </div>
                <p className="mt-4 text-haze">Really encrypted, right here in the page. Nothing is sent or saved.</p>
              </form>
            )}
          </Aos>
        </div>
      </div>
    </section>
  );
};

export default TryIt;
