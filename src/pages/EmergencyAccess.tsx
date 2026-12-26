import React, { useCallback, useEffect, useState } from 'react';
import { Download, Mail, Plus, Trash2 } from 'lucide-react';
import RecoveryPhrase from '../components/RecoveryPhrase';
import ConfirmModal from '../components/ui/ConfirmModal';
import Modal from '../components/ui/Modal';
import PasswordInput from '../components/ui/PasswordInput';
import { Callout, EmptyState, Loader, PageHeader, PanelTitle, Spinner } from '../components/ui/kit';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { checkPassword } from '../utils/auth';
import { downloadText } from '../utils/download';
import { addContact, createEmergencyFile, listContacts, removeContact, type EmergencyContact } from '../utils/emergency';
import { createRecoveryPhrase } from '../utils/recovery';

const day = (time: number) => new Date(time).toLocaleDateString();

/** Opens in the person's own mail app. The words are left out on purpose. */
const instructions = ({ name, email }: EmergencyContact) => {
  const site = window.location.origin;
  const body = `Hi ${name},

I've made you my emergency contact in SecureVault. If something happens to me, you can open my vault with twelve words that I'll give you separately. Please keep them private.

On my device:
1. Open ${site}/unlock
2. Choose "Emergency access" and enter the twelve words

On your own device, if I've given you an emergency file:
1. Open ${site} and create a vault of your own
2. Go to Backup & restore and choose "Restore from file"
3. Pick the file, and enter the twelve words as the password`;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('You are my emergency contact')}&body=${encodeURIComponent(body)}`;
};

const EMPTY = { name: '', email: '', password: '' };

const EmergencyAccess: React.FC = () => {
  const { masterKey } = useAuth();
  const { addNotification } = useNotification();
  const [contacts, setContacts] = useState<EmergencyContact[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [phrase, setPhrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toRemove, setToRemove] = useState<EmergencyContact | null>(null);

  usePageTitle('Emergency access');

  const refresh = useCallback(async () => {
    if (!masterKey) return;
    try {
      setContacts(await listContacts(masterKey));
      setLoadError(false);
    } catch (err) {
      console.error('Loading contacts failed:', err);
      setLoadError(true);
    }
  }, [masterKey]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const close = () => {
    setIsAdding(false);
    setForm(EMPTY);
    setPhrase('');
    setError(null);
  };

  const showWords = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    if (await checkPassword(form.password)) setPhrase(createRecoveryPhrase());
    else setError("That isn't your master password.");
    setBusy(false);
  };

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      if (!(await addContact(form.name.trim(), form.email.trim(), phrase, form.password))) throw new Error('Not unlocked');
      await refresh();
      addNotification({ type: 'success', message: `${form.name.trim()} is now an emergency contact`, duration: 4000 });
      close();
    } catch (err) {
      console.error('Adding a contact failed:', err);
      setError("The contact couldn't be saved. These words don't work yet.");
    } finally {
      setBusy(false);
    }
  };

  const saveFile = async (contact: EmergencyContact) => {
    if (!masterKey) return;
    try {
      const { file, count, skipped } = await createEmergencyFile(contact.id, masterKey);
      const slug = contact.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'contact';
      downloadText(`securevault-emergency-${slug}.json`, file);
      await refresh();
      addNotification({
        type: skipped ? 'warning' : 'success',
        message: `Emergency file with ${count} ${count === 1 ? 'item' : 'items'} saved.${skipped ? ` ${skipped} could not be read.` : ''}`,
        duration: 5000,
      });
    } catch (err) {
      console.error('Emergency file failed:', err);
      addNotification({ type: 'error', message: "The emergency file couldn't be made", duration: 5000 });
    }
  };

  const handleRemove = async () => {
    if (!toRemove) return;
    try {
      await removeContact(toRemove.id);
      await refresh();
      addNotification({ type: 'success', message: 'Emergency contact removed', duration: 3000 });
    } catch (err) {
      console.error('Removing a contact failed:', err);
      addNotification({ type: 'error', message: "The contact couldn't be removed", duration: 5000 });
    }
    setToRemove(null);
  };

  return (
    <div className="fade-in">
      <PageHeader title="Emergency access" lead="Give someone you trust a way into your vault, in case something happens to you.">
        <button type="button" className="btn btn-primary" onClick={() => setIsAdding(true)}><Plus className="h-5 w-5" aria-hidden="true" /> Add contact</button>
      </PageHeader>

      <Callout tone="warning" className="mb-6">
        A contact's words work straight away, with no waiting period and no approval from you. Only add people you fully trust, or keep the words in a sealed envelope.
      </Callout>

      <section className="panel p-6">
        <PanelTitle>Trusted contacts</PanelTitle>
        {loadError ? (
          <Callout tone="error">Your contacts couldn't be loaded. Reload the page to try again.</Callout>
        ) : contacts === null ? (
          <Loader label="Finding your people…" className="py-8" />
        ) : contacts.length > 0 ? (
          <ul className="divide-y divide-base-300">
            {contacts.map((contact) => (
              <li key={contact.id} className="flex animate-enter flex-col gap-4 py-5 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-secondary font-display text-lg font-semibold text-secondary-content" aria-hidden="true">
                    {contact.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-medium">{contact.name}</p>
                    <p className="truncate text-sm text-base-content/70">{contact.email}</p>
                    <p className="text-sm text-base-content/70">
                      Added {day(contact.addedAt)}. {contact.fileSavedAt ? `Emergency file last saved ${day(contact.fileSavedAt)}.` : 'No emergency file yet.'}
                    </p>
                    {contact.lastUsedAt && (
                      <p className="text-sm font-semibold text-error">Opened this vault on {new Date(contact.lastUsedAt).toLocaleString()}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn-quiet" onClick={() => saveFile(contact)}><Download className="h-4 w-4" aria-hidden="true" /> Save emergency file</button>
                  <a className="btn-quiet" href={instructions(contact)}><Mail className="h-4 w-4" aria-hidden="true" /> Email instructions</a>
                  <button type="button" className="btn btn-circle btn-ghost text-error" aria-label={`Remove ${contact.name}`} onClick={() => setToRemove(contact)}>
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Just you and Clem so far" action={<button type="button" className="btn btn-primary" onClick={() => setIsAdding(true)}>Add your first contact</button>}>
            Add someone you'd trust with your house keys.
          </EmptyState>
        )}
      </section>

      <section className="panel mt-6 p-6">
        <PanelTitle>How they get in</PanelTitle>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="font-semibold">On this device</h3>
            <p className="mt-1 text-base-content/75">They choose Emergency access on the unlock screen and enter their twelve words. You'll see here when that happens.</p>
          </div>
          <div>
            <h3 className="font-semibold">On their own device</h3>
            <p className="mt-1 text-base-content/75">They restore the emergency file with the same words. It holds what was in your vault when you saved it, so make a new one now and then.</p>
          </div>
        </div>
      </section>

      {isAdding && (
        <Modal
          title={phrase ? `Words for ${form.name.trim()}` : 'Add trusted contact'}
          onClose={close}
          busy={busy}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={close} disabled={busy}>Cancel</button>
              {phrase ? (
                <button key="save" type="button" className="btn btn-primary" onClick={save} disabled={busy}>{busy && <Spinner />} I've written them down</button>
              ) : (
                <button key="next" type="submit" form="contact-form" className="btn btn-primary" disabled={busy}>{busy && <Spinner />} Continue</button>
              )}
            </>
          }
        >
          {error && <Callout tone="error">{error}</Callout>}
          {phrase ? (
            <>
              <RecoveryPhrase phrase={phrase} label="Emergency words" />
              <Callout tone="warning">Hand these over in person or on paper. They're shown once and sent nowhere.</Callout>
            </>
          ) : (
            <form id="contact-form" className="space-y-4" onSubmit={showWords}>
              <div>
                <label htmlFor="contact-name" className="field-label">Name</label>
                <input id="contact-name" type="text" autoComplete="off" required pattern=".*\S.*" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label htmlFor="contact-email" className="field-label">Email</label>
                <input id="contact-email" type="email" autoComplete="off" required className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <PasswordInput label="Your master password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </form>
          )}
        </Modal>
      )}

      {toRemove && (
        <ConfirmModal title="Remove this contact?" confirmLabel="Remove" onConfirm={handleRemove} onClose={() => setToRemove(null)}>
          {toRemove.name}'s words will stop working on this device. An emergency file they already have can still be opened.
        </ConfirmModal>
      )}
    </div>
  );
};

export default EmergencyAccess;
