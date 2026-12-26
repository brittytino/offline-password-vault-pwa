import React, { useEffect, useState } from 'react';
import { useNotification } from '../contexts/NotificationContext';
import { checkPassword, replaceRecoveryPhrase } from '../utils/auth';
import { hasRecoveryPhrase } from '../utils/keyring';
import { createRecoveryPhrase } from '../utils/recovery';
import RecoveryPhrase from './RecoveryPhrase';
import Modal from './ui/Modal';
import PasswordInput from './ui/PasswordInput';
import { Callout, PanelTitle, Spinner } from './ui/kit';

/** Create or replace the recovery phrase of an unlocked vault. */
const RecoverySettings: React.FC<{ onChange?: () => void }> = ({ onChange }) => {
  const { addNotification } = useNotification();
  const [exists, setExists] = useState<boolean | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [phrase, setPhrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hasRecoveryPhrase().then(setExists, () => setExists(false));
  }, []);

  const close = () => {
    setIsOpen(false);
    setPassword('');
    setPhrase('');
    setError(null);
  };

  const showPhrase = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    if (await checkPassword(password)) setPhrase(createRecoveryPhrase());
    else setError("That isn't your master password.");
    setBusy(false);
  };

  // Saved only once the person says they have it, so closing early keeps the old phrase.
  const save = async () => {
    setBusy(true);
    const saved = await replaceRecoveryPhrase(password, phrase);
    setBusy(false);
    if (!saved) return setError("The phrase couldn't be saved. Your vault is unchanged.");
    setExists(true);
    close();
    addNotification({ type: 'success', message: 'Recovery phrase is ready to use', duration: 4000 });
    onChange?.();
  };

  return (
    <section className="panel p-6">
      <PanelTitle>Recovery phrase</PanelTitle>
      <p className="mb-4 text-base-content/75">
        {exists === false
          ? "This vault doesn't have one yet. Without it, a forgotten master password can't be reset."
          : 'Twelve words that let you set a new master password if you forget yours. A new phrase replaces the old one.'}
      </p>
      <button type="button" className={exists === false ? 'btn btn-primary' : 'btn-quiet'} onClick={() => setIsOpen(true)} disabled={exists === null}>
        {exists === false ? 'Create recovery phrase' : 'Replace recovery phrase'}
      </button>

      {isOpen && (
        <Modal
          title={phrase ? 'Write these words down' : 'Confirm it’s you'}
          onClose={close}
          busy={busy}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={close} disabled={busy}>Cancel</button>
              {phrase ? (
                <button key="save" type="button" className="btn btn-primary" onClick={save} disabled={busy}>{busy && <Spinner />} I've saved it</button>
              ) : (
                <button key="next" type="submit" form="recovery-form" className="btn btn-primary" disabled={busy || !password}>{busy && <Spinner />} Continue</button>
              )}
            </>
          }
        >
          {error && <Callout tone="error">{error}</Callout>}
          {phrase ? (
            <>
              <RecoveryPhrase phrase={phrase} />
              <Callout tone="warning">Anyone with these words and this device can open your vault. They won't be shown again.</Callout>
            </>
          ) : (
            <form id="recovery-form" onSubmit={showPhrase}>
              <PasswordInput label="Master password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </form>
          )}
        </Modal>
      )}
    </section>
  );
};

export default RecoverySettings;
