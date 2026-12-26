import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { createPassword, measureStrength } from '../../utils/password';
import Clem from '../brand/Clem';
import ScoreRing from '../ui/ScoreRing';
import StrengthMeter from '../ui/StrengthMeter';
import { Reveal } from './motion';

const Tool: React.FC<{ title: string; text: string; className?: string; order?: number; children: React.ReactNode }> = ({ title, text, className = '', order, children }) => (
  <Reveal order={order} className={className}>
    <article className="flex h-full flex-col rounded-[1.75rem] bg-base-100 p-6 shadow-card transition-shadow duration-300 hover:shadow-lift sm:p-8">
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="mb-7 mt-2 max-w-md text-base-content/75">{text}</p>
      <div className="mt-auto">{children}</div>
    </article>
  </Reveal>
);

const make = (length: number) =>
  createPassword({ length, includeUppercase: true, includeLowercase: true, includeNumbers: true, includeSymbols: true });

const GeneratorDemo: React.FC = () => {
  const [length, setLength] = useState(18);
  const [password, setPassword] = useState(() => make(18));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const roll = (size: number) => {
    setLength(size);
    setPassword(make(size));
    setCopied(false);
  };

  return (
    <>
      <output className="flex h-24 items-center break-all font-mono text-xl font-medium leading-snug sm:text-2xl">{password}</output>
      <StrengthMeter value={measureStrength(password)} />
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <label className="flex min-w-48 flex-1 items-center gap-3 text-sm font-semibold">
          Length
          <input type="range" min={8} max={36} value={length} onChange={(e) => roll(Number(e.target.value))} className="range range-primary range-sm" />
          <span className="w-6 font-mono">{length}</span>
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={() => roll(length)} aria-label="Generate another password" className="btn-quiet group px-3.5">
            <RefreshCw className="h-5 w-5 transition-transform duration-500 ease-out group-active:-rotate-180" />
          </button>
          <button
            type="button"
            className="btn btn-primary w-28"
            onClick={async () => {
              await navigator.clipboard.writeText(password);
              setCopied(true);
            }}
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </>
  );
};

const FIXES = ['Replace a weak password', 'Stop reusing one', 'Update an old login', 'Make a backup'];

const ScoreDemo: React.FC = () => {
  const [done, setDone] = useState<boolean[]>([false, true, false, false]);
  // Same sum as the app: eight checks, and a warning counts for half.
  const score = Math.round(((4 + done.reduce((sum, on) => sum + (on ? 1 : 0.5), 0)) / 8) * 100);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
      <ScoreRing score={score} className="w-28" />
      <ul className="w-full space-y-1">
        {FIXES.map((label, i) => (
          <li key={label}>
            <label className="flex cursor-pointer items-center gap-3 py-1.5">
              <input type="checkbox" className="checkbox-primary checkbox checkbox-sm" checked={done[i]} onChange={() => setDone(done.map((on, j) => (j === i ? !on : on)))} />
              {label}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
};

const OfflineDemo: React.FC = () => {
  const [online, setOnline] = useState(true);
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <button type="button" role="switch" aria-checked={online} onClick={() => setOnline(!online)} className="flex items-center gap-3 font-semibold">
          <span className={`flex h-9 w-16 items-center rounded-full p-1 transition-colors duration-300 ${online ? 'bg-primary' : 'bg-base-content/40'}`}>
            <span className={`grid h-7 w-7 place-items-center rounded-full bg-white text-deep transition-transform duration-300 ease-out ${online ? 'translate-x-7' : ''}`}>
              {online ? <Wifi className="h-4 w-4" aria-hidden="true" /> : <WifiOff className="h-4 w-4" aria-hidden="true" />}
            </span>
          </span>
          Wi-Fi
        </button>
        <p className="mt-4 min-h-12 max-w-[13rem] text-base-content/75" aria-live="polite">
          {online ? 'Go ahead, switch it off.' : "Clem hasn't noticed. Neither will your vault."}
        </p>
      </div>
      <Clem mood={online ? 'open' : 'sleep'} watch className="w-32 shrink-0 sm:w-36" />
    </div>
  );
};

const NOTES = [
  { title: 'Router login', tag: 'home' },
  { title: 'Alarm code', tag: 'home' },
  { title: 'Passport number', tag: 'travel' },
  { title: 'Spare key location', tag: 'home' },
  { title: 'Bank recovery codes', tag: 'money' },
  { title: 'Hotel safe PIN', tag: 'travel' },
];

const NotesDemo: React.FC = () => {
  const [tag, setTag] = useState<string | null>(null);
  const tags = useMemo(() => [...new Set(NOTES.map((note) => note.tag))], []);
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter example notes by tag">
        {[null, ...tags].map((name) => (
          <button
            key={name ?? 'all'}
            type="button"
            aria-pressed={tag === name}
            onClick={() => setTag(name)}
            className={`rounded-lg px-3 py-1.5 font-semibold transition-colors duration-200 ${tag === name ? 'bg-secondary text-secondary-content' : 'bg-base-200 hover:bg-base-300'}`}
          >
            {name ?? 'All'}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {NOTES.map((note) => {
          const match = !tag || note.tag === tag;
          return (
            <li key={note.title} className={`rounded-xl border border-base-300 px-4 py-3.5 font-medium transition duration-300 ease-out ${match ? '' : 'scale-95 opacity-30'}`}>
              {note.title}
            </li>
          );
        })}
      </ul>
    </>
  );
};

const Tools: React.FC = () => (
  <section id="tools" className="bg-gradient-to-b from-[#DCE8FC] to-[#B4C8F6] py-24 dark:from-[#111843] dark:to-[#0E1440] lg:py-32">
    <div className="wrap">
      <Reveal className="mb-12 max-w-2xl">
        <h2 className="h-section">Have a play. They all work.</h2>
        <p className="mt-5 text-lg text-base-content/80">These are small versions of the tools inside your vault. The generator is the real one.</p>
      </Reveal>
      <div className="grid gap-5 lg:grid-cols-12">
        <Tool className="lg:col-span-7" title="Passwords you'd never think of" text="Random, from your browser's own cryptographic generator.">
          <GeneratorDemo />
        </Tool>
        <Tool className="lg:col-span-5" order={1} title="A check-up with a score" text="Eight checks point out what's weak, reused or overdue.">
          <ScoreDemo />
        </Tool>
        <Tool className="lg:col-span-5" title="Works with the Wi-Fi off" text="Install it once and it opens anywhere, including planes and basements.">
          <OfflineDemo />
        </Tool>
        <Tool className="lg:col-span-7" order={1} title="Notes for everything else" text="Some secrets aren't passwords. Tag them and find them in a second.">
          <NotesDemo />
        </Tool>
      </div>
    </div>
  </section>
);

export default Tools;
