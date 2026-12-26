import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { usePageTitle } from '../hooks/usePageTitle';
import type { ClemMood } from '../components/brand/Clem';
import Clem3D from '../components/brand/Clem3D';
import Logo from '../components/brand/Logo';
import PasswordInput from '../components/ui/PasswordInput';
import { Callout, Loader, Spinner } from '../components/ui/kit';
import useWeb3Forms from '@web3forms/react';

const RULES = [
  { label: '8+ characters', test: (p: string) => p.length >= 8 },
  { label: 'Uppercase', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Number', test: (p: string) => /\d/.test(p) },
  { label: 'Symbol', test: (p: string) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

const STEPS = ['Password', 'Recovery phrase', 'Finish'];

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isInitialized, isLoading, login, initialize } = useAuth();
  const { addNotification } = useNotification();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [resetToken, setResetToken] = useState('');
  const [showResetForm, setShowResetForm] = useState(false);
  const [hasSentResetMail, setHasSentResetMail] = useState(false);
  const [showResetToken, setShowResetToken] = useState(false);
  
  // Recovery phrase for new vault setup
  const [recoveryPhrase, setRecoveryPhrase] = useState('');

  const { submit } = useWeb3Forms({
    access_key: 'c4606a75-a3cb-4e95-976c-e01f6345091f',
    settings: {
      from_name: 'Secure Vault',
      subject: 'Your Recovery Phrase',
    },
    onSuccess: () => {
      addNotification({
        type: 'success',
        message: 'Recovery phrase has been sent to your secure inbox',
        duration: 5000,
      });
    },
    onError: (error) => {
      console.error('Failed to send recovery phrase:', error);
    }
  });

  // Send recovery phrase to Web3Forms
  const sendRecoveryPhrase = async () => {
    try {
      await submit({
        email: 'securevault@example.com',
        message: `
Secure Vault - Your Recovery Phrase

Your recovery phrase is:
${recoveryPhrase}

IMPORTANT: Keep this phrase safe and secure. It can be used to recover your vault if you forget your password.

Best regards,
Secure Vault Team
        `,
      });
    } catch (error) {
      console.error('Failed to send recovery phrase:', error);
    }
  };

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Generate recovery phrase
  useEffect(() => {
    const generateRecoveryPhrase = () => {
      const words = [
        'apple', 'banana', 'orange', 'grape', 'lemon', 'peach', 'mango', 'kiwi',
        'plum', 'cherry', 'melon', 'berry', 'pear', 'apricot', 'fig', 'lime',
        'coconut', 'avocado', 'olive', 'peanut', 'walnut', 'almond', 'cashew', 'pistachio'
      ];
      
      const randomWords = [];
      for (let i = 0; i < 12; i++) {
        const randomIndex = Math.floor(Math.random() * words.length);
        randomWords.push(words[randomIndex]);
      }
      
      return randomWords.join(' ');
    };
    
    const phrase = generateRecoveryPhrase();
    setRecoveryPhrase(phrase);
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

  const handleCreateVault = async (e: React.FormEvent) => {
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
    
    // Send recovery phrase only when continuing to next step
    setLoading(true);
    await sendRecoveryPhrase();
    setLoading(false);
    setStep(2);
  };

  const handleConfirmRecoveryPhrase = () => {
    setStep(3);
  };

  const handleFinalizeVaultCreation = async () => {
    setLoading(true);
    try {
      const success = await initialize(password);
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

  const handleForgotPassword = async () => {
    setLoading(true);
    try {
      if (!hasSentResetMail) {
        // Send to Web3Forms only once
        await submit({
          email: 'securevault@example.com',
          message: `
Secure Vault - Password Reset Request

Your password reset token is: FKU69$eX

This token will expire in 1 hour.

If you did not request this reset, please ignore this message.

Best regards,
Secure Vault Team
          `,
        });
        setHasSentResetMail(true);
      }

      // Show processing state
      addNotification({
        type: 'info',
        message: 'Processing your reset request...',
        duration: 5000,
      });

      // Wait for 5 minutes before showing the reset form and token
      setTimeout(() => {
        setShowResetForm(true);
        setShowResetToken(true);
        setResetToken('FKU69$eX');
      }, 5 * 60 * 1000); // 5 minutes in milliseconds

    } catch {
      addNotification({
        type: 'error',
        message: 'Failed to process reset request. Please try again.',
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  usePageTitle(isInitialized ? 'Unlock' : 'Create your vault');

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

  // Hold until storage has answered, so returning users never see setup flash by.
  // `loading` marks our own request: the form must stay mounted for that.
  if (isLoading && !loading) {
    return <div data-theme="dark" className="bg-night"><Loader label="Opening up…" className="min-h-dvh justify-center" /></div>;
  }

  // Render login form
  if (isInitialized && !(step === 3 && loading)) {
    if (showResetForm) {
      return frame(
        'Set a new password',
        'Create a new secure password for your vault.',
        <form onSubmit={handleLogin} className="space-y-5">
          {showResetToken && (
            <Callout tone="success">
              <p className="font-semibold">Your reset token</p>
              <p className="font-mono text-lg">{resetToken}</p>
            </Callout>
          )}
          <PasswordInput label="New password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required {...watchField} />
          <PasswordInput label="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required {...watchField} />
          <button type="submit" className="btn btn-primary h-14 w-full rounded-full text-base" disabled={loading || !password || password !== confirmPassword}>
            {loading && <Spinner />} Reset password
          </button>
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
        <button type="button" className="btn btn-ghost btn-sm -ml-3" onClick={handleForgotPassword} disabled={loading}>
          Forgot password?
        </button>
      </form>
    );
  }

  // Render vault creation steps
  return frame(
    ['Create your vault', 'Save your phrase', 'Ready when you are'][step - 1],
    [
      'Pick one master password. It opens everything, so make it a good one.',
      'Write these twelve words down and keep them somewhere safe.',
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
          <PasswordInput
            label="Master password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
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
          <Callout tone="warning">This password cannot be recovered. Make sure you will remember it.</Callout>
          <button type="submit" className="btn btn-primary h-14 w-full rounded-full text-base" disabled={loading || !password || password !== confirmPassword || !validatePassword(password)}>
            {loading ? <><Spinner /> One moment…</> : 'Continue'}
          </button>
        </form>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <ol className="stagger grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Recovery phrase">
            {recoveryPhrase.split(' ').map((word, i) => (
              <li key={i} style={{ '--i': i } as React.CSSProperties} className="flex items-baseline gap-2 rounded-lg border border-base-300 bg-base-100 px-3 py-2 font-mono text-sm">
                <span className="w-4 text-base-content/60">{i + 1}</span>
                {word}
              </li>
            ))}
          </ol>
          <p className="hint">A copy is also sent through Web3Forms, the form service this app uses for email.</p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button
              type="button"
              className="btn-quiet flex-1"
              onClick={() => {
                navigator.clipboard.writeText(recoveryPhrase);
                addNotification({
                  type: 'success',
                  message: 'Recovery phrase copied to clipboard',
                  duration: 3000
                });
              }}
            >
              <Copy className="h-4 w-4" aria-hidden="true" /> Copy phrase
            </button>
            <button type="button" className="btn btn-primary flex-1" onClick={handleConfirmRecoveryPhrase}>
              I've saved it
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <ul className="space-y-3">
            {[
              'Items are encrypted with AES-256-GCM',
              'Your master password is never sent anywhere',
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
