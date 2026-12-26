import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { usePageTitle } from '../hooks/usePageTitle';
import type { ClemMood } from '../components/brand/Clem';
import Clem3D from '../components/brand/Clem3D';
import Logo from '../components/brand/Logo';
import PasswordInput from '../components/ui/PasswordInput';
import { Callout, Loader, Spinner } from '../components/ui/kit';
import ConfirmModal from '../components/ui/ConfirmModal';
import RecoveryPhrase from '../components/RecoveryPhrase';
import { hasEmergencyContacts } from '../utils/emergency';
import { hasRecoveryPhrase } from '../utils/keyring';
import { createRecoveryPhrase, isValidPhrase, normalizePhrase } from '../utils/recovery';
import { clearAllData } from '../utils/storage';

const RULES = [
  { label: '8+ characters', test: (p: string) => p.length >= 8 },
  { label: 'Uppercase', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Number', test: (p: string) => /\d/.test(p) },
  { label: 'Symbol', test: (p: string) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

const STEPS = ['Password', 'Recovery phrase', 'Finish'];

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isInitialized, isLoading, login, initialize, recover, openAsContact } = useAuth();
  const { addNotification } = useNotification();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  // Forgotten password. Null until we know whether this vault has a recovery phrase.
  const [forgot, setForgot] = useState(false);
  const [canRecover, setCanRecover] = useState<boolean | null>(null);
  const [phraseInput, setPhraseInput] = useState('');
  // Emergency access, offered only when this vault has contacts.
  const [emergency, setEmergency] = useState(false);
  const [hasContacts, setHasContacts] = useState(false);
  const [showStartOver, setShowStartOver] = useState(false);

  // Recovery phrase for new vault setup. It never leaves this page.
  const [recoveryPhrase] = useState(createRecoveryPhrase);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    hasEmergencyContacts().then(setHasContacts, () => {});
  }, []);

  // Validate password strength
  const validatePassword = (password: string): boolean => {
    if (!password) return false;
    
    const hasNumber = /\d/.test(password);
    const hasUppercase = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isLongEnough = password.length >= 8;
    
    return hasNumber && hasUppercase && hasSpecial && isLongEnough;
  };

  const handleCreateVault = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!validatePassword(password)) {
      setError('Password must be at least 8 characters with at least one number, one uppercase letter, and one special character');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setStep(2);
  };

  const handleConfirmRecoveryPhrase = () => {
    setStep(3);
  };

  const handleFinalizeVaultCreation = async () => {
    setLoading(true);
    try {
      const success = await initialize(password, recoveryPhrase);
      if (success) {
        await login(password);
        addNotification({
          type: 'success',
          message: 'Vault created successfully! Welcome to Secure Vault.',
          duration: 5000
        });
        navigate('/dashboard');
      } else {
        setError('Failed to create vault. Please try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const success = await login(password);
      if (success) {
        addNotification({
          type: 'success',
          message: 'Welcome back! You are now logged in.',
          duration: 3000
        });
        navigate('/dashboard');
      } else {
        setError('Invalid password. Please try again.');
        addNotification({
          type: 'error',
          message: 'Login failed. Please check your password.',
          duration: 3000
        });
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openForgot = async () => {
    setForgot(true);
    setError(null);
    setPassword('');
    setConfirmPassword('');
    setCanRecover(await hasRecoveryPhrase().catch(() => false));
  };

  const closeForgot = () => {
    setForgot(false);
    setEmergency(false);
    setError(null);
    setPassword('');
    setConfirmPassword('');
    setPhraseInput('');
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const phrase = normalizePhrase(phraseInput);
    if (!isValidPhrase(phrase)) {
      setError("Those twelve words don't fit together. Check the spelling and the order.");
      return;
    }
    setLoading(true);
    try {
      if (await recover(phrase, password)) {
        addNotification({ type: 'success', message: 'New password saved. Your vault is open.', duration: 5000 });
        navigate('/dashboard');
      } else {
        setError("That phrase doesn't open this vault. If you made a newer one in Settings, only the newest works.");
      }
    } catch (err) {
      setError("Your new password couldn't be saved. The old one still applies.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEmergency = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (await openAsContact(normalizePhrase(phraseInput))) {
        navigate('/dashboard');
      } else {
        setError("Those words don't open this vault. Check the spelling and the order.");
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartOver = async () => {
    try {
      await clearAllData();
      window.location.replace('/unlock');
    } catch (err) {
      setShowStartOver(false);
      setError('Failed to reset the vault');
      console.error(err);
    }
  };

  usePageTitle(emergency ? 'Emergency access' : forgot ? 'Forgot password' : isInitialized ? 'Unlock' : 'Create your vault');

  // Clem looks away while a password is typed, and peeks when it is revealed.
  let mood: ClemMood = 'open';
  if (loading) mood = 'loading';
  else if (error) mood = 'worried';
  else if (typing && (password || confirmPassword)) mood = revealed ? 'peek' : 'shut';
  else if (!isInitialized && step === 3) mood = 'happy';

  const watchField = {
    onFocus: () => setTyping(true),
    onBlur: () => setTyping(false),
    onReveal: setRevealed,
  };

  const frame = (title: string, lead: string, children: React.ReactNode) => (
    <div data-theme="dark" className="relative grid min-h-dvh grid-rows-[auto_auto_1fr] overflow-hidden bg-night text-moon lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_1fr]">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-40 h-[95vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(98_70_234/.5),transparent)] lg:left-[27%] lg:top-1/2" />
      <Link to="/" className="relative z-10 justify-self-start p-5 sm:p-8 lg:col-span-2"><Logo /></Link>
      <Clem3D mood={mood} className="relative -my-4 h-56 lg:mb-8 lg:mt-[-4rem] lg:h-auto" label="Clem the clam, guarding your vault" />
      <main className="relative z-10 flex flex-col px-5 pb-10 sm:px-10 lg:pb-24">
        <div key={title} className="fade-in mx-auto flex w-full max-w-md flex-1 flex-col lg:justify-center">
          <h1 className="text-5xl font-medium leading-none tracking-[-.045em] sm:text-6xl">{title}</h1>
          <p className="mb-8 mt-4 text-lg text-haze">{lead}</p>
          {error && <Callout tone="error" className="mb-5">{error}</Callout>}
          {children}
        </div>
      </main>
    </div>
  );

  const newPasswordFields = (label: string, autoFocus = true) => (
    <>
      <PasswordInput
        label={label}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoFocus={autoFocus}
        required
        minLength={8}
        hint={
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1" aria-label="Password requirements">
            {RULES.map(({ label, test }) => {
              const met = test(password);
              return (
                <li key={label} className={`flex items-center gap-1.5 transition-colors ${met ? 'font-medium text-success' : 'text-base-content/70'}`}>
                  <span className={`grid h-4 w-4 place-items-center rounded-full border transition ${met ? 'scale-110 border-success bg-success text-success-content' : 'border-base-content/40'}`}>
                    {met && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
                  </span>
                  {label}
                  <span className="sr-only">{met ? ', met' : ', not met'}</span>
                </li>
              );
            })}
          </ul>
        }
        {...watchField}
      />
      <PasswordInput
        label="Confirm password"
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        hint={
          password && confirmPassword ? (
            <span role="status" className={password === confirmPassword ? 'text-success' : 'text-error'}>
              {password === confirmPassword ? 'Passwords match' : 'Passwords do not match'}
            </span>
          ) : undefined
        }
        {...watchField}
      />
    </>
  );

  const phraseField = (label: string) => (
    <div>
      <label htmlFor="phrase" className="field-label">{label}</label>
      <textarea
        id="phrase"
        className="field min-h-24 font-mono"
        placeholder="Twelve words, in order"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={phraseInput}
        onChange={(e) => setPhraseInput(e.target.value)}
        autoFocus
        required
      />
    </div>
  );

  // Hold until storage has answered, so returning users never see setup flash by.
  // `loading` marks our own request: the form must stay mounted for that.
  if (isLoading && !loading) {
    return <div data-theme="dark" className="bg-night"><Loader label="Opening up…" className="min-h-dvh justify-center" /></div>;
  }

  // Render login form
  if (isInitialized && !(step === 3 && loading)) {
    const back = (
      <button type="button" className="btn btn-ghost btn-sm -ml-3" onClick={closeForgot} disabled={loading}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to unlock
      </button>
    );

    if (emergency) {
      return frame(
        'Emergency access',
        'Were you given twelve words by the owner of this vault? Enter them here to open it.',
        <form onSubmit={handleEmergency} className="space-y-5">
          {phraseField('Emergency words')}
          <Callout tone="info">The owner will see that the vault was opened this way.</Callout>
          <button type="submit" className="btn btn-primary h-14 w-full rounded-full text-base" disabled={loading || !phraseInput.trim()}>
            {loading ? <><Spinner /> Opening the vault…</> : 'Open vault'}
          </button>
          {back}
        </form>
      );
    }

    if (forgot && canRecover !== null) {
      const startOver = (
        <>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowStartOver(true)} disabled={loading}>Start over</button>
          {showStartOver && (
            <ConfirmModal title="Delete this vault?" confirmLabel="Delete and start over" onConfirm={handleStartOver} onClose={() => setShowStartOver(false)}>
              Everything in the locked vault is permanently deleted from this device, and you get a new, empty one. A backup file can still be restored into it with the backup's own password.
            </ConfirmModal>
          )}
        </>
      );
      if (!canRecover) {
        return frame(
          'No phrase to use',
          "This vault doesn't have a working recovery phrase, so its password can't be reset.",
          <div className="space-y-5">
            <Callout tone="info">
              Vaults made with an earlier version were given twelve words that never worked. If you remember your password, unlock and make a real phrase in Settings.
            </Callout>
            <p className="text-haze">Have a backup file? Start over with an empty vault, then restore the file into it.</p>
            <div className="flex justify-between">{back}{startOver}</div>
          </div>
        );
      }
      return frame(
        'Forgot it? No panic',
        'Enter your recovery phrase and choose a new master password. Your items stay as they are.',
        <form onSubmit={handleRecover} className="space-y-5">
          {phraseField('Recovery phrase')}
          {newPasswordFields('New master password', false)}
          <button type="submit" className="btn btn-primary h-14 w-full rounded-full text-base" disabled={loading || !phraseInput.trim() || password !== confirmPassword || !validatePassword(password)}>
            {loading ? <><Spinner /> Opening your vault…</> : 'Set new password'}
          </button>
          <div className="flex justify-between">{back}{startOver}</div>
        </form>
      );
    }

    return frame(
      'Welcome back',
      'Enter your master password to unlock your vault.',
      <form onSubmit={handleLogin} className="space-y-5">
        <PasswordInput
          label="Master password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          required
          {...watchField}
        />
        <button type="submit" className="btn btn-primary h-14 w-full rounded-full text-base" disabled={loading}>
          {loading ? <><Spinner /> Unlocking…</> : 'Unlock vault'}
        </button>
        <div className="flex justify-between">
          <button type="button" className="btn btn-ghost btn-sm -ml-3" onClick={openForgot} disabled={loading}>
            Forgot password?
          </button>
          {hasContacts && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEmergency(true); setError(null); setPassword(''); }} disabled={loading}>
              Emergency access
            </button>
          )}
        </div>
      </form>
    );
  }

  // Render vault creation steps
  return frame(
    ['Create your vault', 'Save your phrase', 'Ready when you are'][step - 1],
    [
      'Pick one master password. It opens everything, so make it a good one.',
      'If you forget your password, these twelve words let you set a new one. Write them down in order.',
      'One tap and your vault is ready to use.',
    ][step - 1],
    <>
      <ol className="mb-7 grid grid-cols-3 gap-2" aria-label="Setup progress">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={step === i + 1 ? 'step' : undefined} className={`text-sm font-medium ${step >= i + 1 ? '' : 'text-base-content/70'}`}>
            <span className="mb-2 block h-1.5 overflow-hidden rounded-full bg-base-300">
              <span className={`block h-full origin-left rounded-full bg-shell transition-transform duration-500 ease-out ${step >= i + 1 ? '' : 'scale-x-0'}`} />
            </span>
            {label}
          </li>
        ))}
      </ol>

      {step === 1 && (
        <form onSubmit={handleCreateVault} className="space-y-5">
          {newPasswordFields('Master password')}
          <Callout tone="warning">Nobody can look this password up for you. If you forget it, only the recovery phrase on the next screen gets you back in.</Callout>
          <button type="submit" className="btn btn-primary h-14 w-full rounded-full text-base" disabled={!password || password !== confirmPassword || !validatePassword(password)}>
            Continue
          </button>
        </form>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <RecoveryPhrase phrase={recoveryPhrase} />
          <Callout tone="warning">These words are shown once and sent nowhere. Anyone who has them and this device can open your vault.</Callout>
          <button type="button" className="btn btn-primary h-14 w-full rounded-full text-base" onClick={handleConfirmRecoveryPhrase}>
            I've saved it
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <ul className="space-y-3">
            {[
              'Items are encrypted with AES-256-GCM',
              'Your password and recovery phrase are never sent anywhere',
              'Everything works with no internet connection',
            ].map((line) => (
              <li key={line} className="flex items-center gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                  <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                </span>
                {line}
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-primary h-14 w-full rounded-full text-base" onClick={handleFinalizeVaultCreation} disabled={loading}>
            {loading ? <><Spinner /> Creating…</> : 'Create my vault'}
          </button>
        </div>
      )}

      {step > 1 && (
        <button type="button" className="btn btn-ghost btn-sm -ml-3 mt-5 self-start" onClick={() => setStep(step - 1)} disabled={loading}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
        </button>
      )}
    </>
  );
};

export default Login;
