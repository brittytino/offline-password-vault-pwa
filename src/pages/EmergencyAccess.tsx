import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';
import { usePageTitle } from '../hooks/usePageTitle';
import useWeb3Forms from '@web3forms/react';
import ConfirmModal from '../components/ui/ConfirmModal';
import Modal from '../components/ui/Modal';
import { Callout, EmptyState, PageHeader, PanelTitle, Spinner } from '../components/ui/kit';

interface TrustedContact {
  id: string;
  name: string;
  email: string;
  recoveryKey?: string;
  dateAdded: number;
}

const EmergencyAccess: React.FC = () => {
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentContact, setCurrentContact] = useState<TrustedContact | null>(null);
  const [newContact, setNewContact] = useState({
    name: '',
    email: '',
  });
  const [isSending, setIsSending] = useState(false);
  const { addNotification } = useNotification();

  const { submit } = useWeb3Forms({
    access_key: 'c4606a75-a3cb-4e95-976c-e01f6345091f',
    settings: {
      from_name: 'Secure Vault',
      subject: 'Emergency Access Request',
    },
    onSuccess: () => {
      addNotification({
        type: 'success',
        message: 'Emergency access request sent successfully',
        duration: 5000,
      });
    },
    onError: (error) => {
      console.error('Failed to send emergency access request:', error);
    }
  });

  const generateRecoveryKey = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    const randomValues = new Uint8Array(20);
    window.crypto.getRandomValues(randomValues);
    
    for (let i = 0; i < 20; i++) {
      result += chars.charAt(randomValues[i] % chars.length);
    }
    
    // Format as XXXXX-XXXXX-XXXXX-XXXXX
    return `${result.substring(0, 5)}-${result.substring(5, 10)}-${result.substring(10, 15)}-${result.substring(15, 20)}`;
  };

  const handleAddContact = async () => {
    if (!newContact.name || !newContact.email) {
      addNotification({
        type: 'error',
        message: 'Please fill in all fields',
        duration: 3000,
      });
      return;
    }

    const recoveryKey = generateRecoveryKey();
    
    const contact: TrustedContact = {
      id: `contact_${Date.now()}`,
      name: newContact.name,
      email: newContact.email,
      recoveryKey,
      dateAdded: Date.now(),
    };

    // Send emergency access request through Web3Forms
    setIsSending(true);
    try {
      await submit({
        email: newContact.email,
        message: `
Secure Vault - Emergency Access Request

Dear ${newContact.name},

You have been added as a trusted contact for emergency access to a Secure Vault account.

Your recovery key is: ${recoveryKey}

This key can be used to request emergency access to the vault. Please keep this key secure and do not share it with anyone.

If you did not expect this request, please ignore this message.

Best regards,
Secure Vault Team
        `,
      });

      setContacts([...contacts, contact]);
      setNewContact({ name: '', email: '' });
      setShowAddModal(false);
      
      addNotification({
        type: 'success',
        message: 'Trusted contact added and notified successfully',
        duration: 3000,
      });
    } catch {
      addNotification({
        type: 'error',
        message: 'Failed to send emergency access request',
        duration: 3000,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteContact = () => {
    if (!currentContact) return;
    
    setContacts(contacts.filter(contact => contact.id !== currentContact.id));
    setShowDeleteModal(false);
    
    addNotification({
      type: 'success',
      message: 'Trusted contact removed',
      duration: 3000,
    });
  };

  usePageTitle('Emergency access');

  return (
    <div className="fade-in">
      <PageHeader title="Emergency access" lead="Name the people you'd want to be able to ask for access if something happened to you.">
        <button type="button" className="btn btn-primary" onClick={() => setShowAddModal(true)}><Plus className="h-5 w-5" aria-hidden="true" /> Add contact</button>
      </PageHeader>

      <Callout tone="warning" className="mb-6">Only add people you fully trust.</Callout>

      <section className="panel p-6">
        <PanelTitle>Trusted contacts</PanelTitle>
        {contacts.length > 0 ? (
          <ul className="divide-y divide-base-300">
            {contacts.map((contact) => (
              <li key={contact.id} className="flex animate-enter items-start gap-4 py-4 sm:items-center">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary font-display text-lg font-semibold text-secondary-content" aria-hidden="true">
                  {contact.name.charAt(0).toUpperCase()}
                </span>
                <div className="grid min-w-0 flex-1 gap-1 sm:grid-cols-2 sm:items-center">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{contact.name}</p>
                    <p className="truncate text-sm text-base-content/70">{contact.email}, added {new Date(contact.dateAdded).toLocaleDateString()}</p>
                  </div>
                  <p className="break-all font-mono text-sm"><span className="sr-only">Recovery key: </span>{contact.recoveryKey}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-circle btn-ghost text-error"
                  aria-label={`Remove ${contact.name}`}
                  onClick={() => {
                    setCurrentContact(contact);
                    setShowDeleteModal(true);
                  }}
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Just you and Clem so far" action={<button type="button" className="btn btn-primary" onClick={() => setShowAddModal(true)}>Add your first contact</button>}>
            Add someone you'd trust with your house keys.
          </EmptyState>
        )}
      </section>

      {showAddModal && (
        <Modal
          title="Add trusted contact"
          onClose={() => setShowAddModal(false)}
          busy={isSending}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)} disabled={isSending}>Cancel</button>
              <button type="submit" form="contact-form" className="btn btn-primary" disabled={isSending}>{isSending && <Spinner />} {isSending ? 'Sending…' : 'Add contact'}</button>
            </>
          }
        >
          <form id="contact-form" noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleAddContact(); }}>
            <div>
              <label htmlFor="contact-name" className="field-label">Name</label>
              <input id="contact-name" type="text" autoComplete="off" className="field" value={newContact.name} onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} />
            </div>
            <div>
              <label htmlFor="contact-email" className="field-label">Email</label>
              <input id="contact-email" type="email" autoComplete="off" className="field" value={newContact.email} onChange={(e) => setNewContact({ ...newContact, email: e.target.value })} />
            </div>
            <Callout tone="info">A recovery key is generated for this contact and sent with their name and email through Web3Forms.</Callout>
          </form>
        </Modal>
      )}

      {showDeleteModal && (
        <ConfirmModal title="Remove this contact?" confirmLabel="Remove" onConfirm={handleDeleteContact} onClose={() => setShowDeleteModal(false)}>
          {currentContact?.name} will no longer be able to request emergency access.
        </ConfirmModal>
      )}
    </div>
  );
};

export default EmergencyAccess;
