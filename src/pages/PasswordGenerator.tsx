import React, { useState, useEffect } from 'react';
import { Copy, RefreshCw, Check } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import { usePageTitle } from '../hooks/usePageTitle';
import StrengthMeter from '../components/ui/StrengthMeter';
import { Callout, PageHeader, PanelTitle } from '../components/ui/kit';
import { createPassword, measureStrength } from '../utils/password';

const PasswordGenerator: React.FC = () => {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [copied, setCopied] = useState(false);
  const [passwordHistory, setPasswordHistory] = useState<string[]>([]);
  const { addNotification } = useNotification();

  // Generate password on component mount and when options change
  useEffect(() => {
    generatePassword();
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols, excludeSimilar, excludeAmbiguous]);

  const passwordStrength = measureStrength(password);

  const generatePassword = () => {
    if (!includeUppercase && !includeLowercase && !includeNumbers && !includeSymbols) {
      addNotification({
        type: 'warning',
        message: 'Please select at least one character type',
        duration: 3000
      });
      return;
    }

    const finalPassword = createPassword({
      length,
      includeUppercase,
      includeLowercase,
      includeNumbers,
      includeSymbols,
      excludeSimilar,
      excludeAmbiguous,
    });

    setPassword(finalPassword);
    setCopied(false);
    
    // Add to history (keep last 10)
    setPasswordHistory(prev => {
      const newHistory = [finalPassword, ...prev];
      return newHistory.slice(0, 10);
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(password);
    setCopied(true);
    addNotification({
      type: 'success',
      message: 'Password copied to clipboard',
      duration: 2000
    });
    
    // Reset copied status after 2 seconds
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  usePageTitle('Password generator');

  const copyFromHistory = (item: string) => {
    navigator.clipboard.writeText(item);
    addNotification({
      type: 'success',
      message: 'Password copied to clipboard',
      duration: 2000
    });
  };

  const toggles: [string, boolean, (on: boolean) => void][] = [
    ['Uppercase (A-Z)', includeUppercase, setIncludeUppercase],
    ['Lowercase (a-z)', includeLowercase, setIncludeLowercase],
    ['Numbers (0-9)', includeNumbers, setIncludeNumbers],
    ['Symbols (!@#$%)', includeSymbols, setIncludeSymbols],
    ['Skip look-alikes (i l 1 L o 0 O)', excludeSimilar, setExcludeSimilar],
    ['Skip ambiguous ({ } [ ] ( ) / \\ \' " ` ~)', excludeAmbiguous, setExcludeAmbiguous],
  ];

  return (
    <div className="fade-in">
      <PageHeader title="Password generator" lead="Long, random and unique. Copy it straight into a new vault item." />

      <section aria-label="Generated password">
        <div data-theme="dark" className="stage p-6 sm:p-10">
          <output className="flex min-h-[9rem] items-center break-all font-mono text-3xl font-medium leading-snug sm:text-5xl sm:leading-[1.2]">
            <span>
              {[...password].map((char, i) => (
                <span key={i} className={/[0-9]/.test(char) ? 'text-shell' : /[A-Za-z]/.test(char) ? '' : 'text-warning'}>{char}</span>
              ))}
            </span>
          </output>
          <div className="mt-5"><StrengthMeter value={passwordStrength} /></div>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button type="button" className="btn btn-primary sm:w-44" onClick={copyToClipboard}>
              {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button type="button" className="btn-quiet group" onClick={generatePassword}>
              <RefreshCw className="h-5 w-5 transition-transform duration-500 ease-out group-active:-rotate-180" aria-hidden="true" />
              Generate another
            </button>
          </div>
          {passwordStrength < 60 && (
            <Callout tone="warning" className="mt-5">This password may not be strong enough for sensitive accounts.</Callout>
          )}
        </div>

        <div className="panel mt-6 grid gap-8 p-6 sm:p-8 md:grid-cols-2">
          <div>
            <label htmlFor="length" className="field-label flex justify-between">
              Length <span className="font-mono">{length}</span>
            </label>
            <input
              id="length"
              type="range"
              min="8"
              max="64"
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value))}
              className="range range-accent"
              step="1"
            />
            <div className="mt-1 flex justify-between font-mono text-sm text-base-content/70"><span>8</span><span>64</span></div>
          </div>
          <fieldset className="space-y-1">
            <legend className="field-label">Characters</legend>
            {toggles.map(([label, on, set]) => (
              <label key={label} className="flex cursor-pointer items-center justify-between gap-4 py-1.5">
                <span>{label}</span>
                <input type="checkbox" className="toggle toggle-accent" checked={on} onChange={(e) => set(e.target.checked)} />
              </label>
            ))}
          </fieldset>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="panel p-6">
          <PanelTitle>This session</PanelTitle>
          <ul className="-mx-3 max-h-72 overflow-y-auto">
            {passwordHistory.map((item, index) => (
              <li key={index}>
                <button type="button" className="row-link flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left" onClick={() => copyFromHistory(item)} aria-label={`Copy ${item}`}>
                  <span className="min-w-0 flex-1 truncate font-mono text-sm">{item}</span>
                  <Copy className="h-4 w-4 shrink-0 text-base-content/60" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel p-6">
          <PanelTitle>Good habits</PanelTitle>
          <ul className="list-disc space-y-2 pl-5 text-base-content/80 marker:text-accent">
            <li>Use a different password for every account.</li>
            <li>Go for 12 characters or more.</li>
            <li>Leave out names, birthdays and common words.</li>
            <li>Consider a passphrase for the accounts that matter most.</li>
            <li>Replace anything that turns up in a data breach.</li>
          </ul>
        </section>
      </div>
    </div>
  );
};

export default PasswordGenerator;
