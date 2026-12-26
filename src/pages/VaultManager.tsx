import React, { useState, useEffect } from 'react';
import { ChevronRight, Copy, Edit, Plus, Trash2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useNotification } from '../contexts/NotificationContext';
import { usePageTitle } from '../hooks/usePageTitle';
import ConfirmModal from '../components/ui/ConfirmModal';
import ItemIcon, { ITEM_LABELS } from '../components/ui/ItemIcon';
import Modal from '../components/ui/Modal';
import PasswordInput from '../components/ui/PasswordInput';
import SearchField from '../components/ui/SearchField';
import { Callout, EmptyState, Loader, PageHeader, Spinner } from '../components/ui/kit';

type ItemType = 'password' | 'note' | 'card' | 'other';

interface FormData {
  name: string;
  type: ItemType;
  data: Record<string, any>;
}

const VaultManager: React.FC = () => {
  const { items, isLoading, error, createItem, updateItem, deleteItem, refreshItems } = useData();
  const { addNotification } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    type: 'password',
    data: {
      username: '',
      password: '',
      url: '',
      notes: '',
    },
  });

  useEffect(() => {
    refreshItems();
  }, [refreshItems]);

  // Filter items based on search term
  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'password',
      data: {
        username: '',
        password: '',
        url: '',
        notes: '',
      },
    });
  };

  const handleAddItem = async () => {
    if (!formData.name.trim()) {
      return;
    }

    const success = await createItem({
      name: formData.name,
      type: formData.type,
      data: formData.data,
    });

    if (success) {
      resetForm();
      setShowAddModal(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!currentItem || !formData.name.trim()) {
      return;
    }

    const success = await updateItem(currentItem.id, {
      name: formData.name,
      type: formData.type,
      data: formData.data,
    });

    if (success) {
      setShowViewModal(false);
      setIsEditing(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!currentItem) {
      return;
    }

    const success = await deleteItem(currentItem.id);
    if (success) {
      setShowDeleteModal(false);
      setShowViewModal(false);
    }
  };

  const openViewModal = (item: any) => {
    setCurrentItem(item);
    setFormData({
      name: item.name,
      type: item.type,
      data: { ...item.data },
    });
    setIsEditing(false);
    setShowViewModal(true);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    addNotification({ type: 'success', message: 'Copied to clipboard', duration: 2000 });
  };

  usePageTitle('Vault');

  const readOnly = showViewModal && !isEditing;
  const setField = (key: string, value: string) => setFormData({ ...formData, data: { ...formData.data, [key]: value } });
  const field = (key: string) => ({
    value: formData.data[key] || '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setField(key, e.target.value),
    disabled: readOnly,
  });
  const copyButton = (key: string, label: string) =>
    readOnly && formData.data[key] ? (
      <button type="button" className="btn btn-ghost btn-sm h-10 w-10 px-0" aria-label={`Copy ${label}`} onClick={() => copyToClipboard(formData.data[key])}>
        <Copy className="h-5 w-5" />
      </button>
    ) : undefined;

  const renderText = (key: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`item-${key}`} className="field-label">{label}</label>
      <div className="relative">
        <input id={`item-${key}`} type="text" autoComplete="off" className="field" {...props} {...field(key)} />
        <div className="absolute inset-y-0 right-1 flex items-center">{copyButton(key, label.toLowerCase())}</div>
      </div>
    </div>
  );
  const renderArea = (key: string, label: string) => (
    <div>
      <label htmlFor={`item-${key}`} className="field-label">{label}</label>
      <textarea id={`item-${key}`} className="field min-h-32" {...field(key)} />
    </div>
  );

  const renderFormFields = () => {
    switch (formData.type) {
      case 'password':
        return (
          <>
            {renderText('username', 'Username or email')}
            <PasswordInput label="Password" extra={copyButton('password', 'password')} {...field('password')} />
            {renderText('url', 'Website')}
          </>
        );
      case 'note':
        // Notes written on the Notes page keep their text under `content`.
        return renderArea('content' in formData.data ? 'content' : 'notes', 'Note');
      case 'card':
        return (
          <>
            <PasswordInput label="Card number" inputMode="numeric" extra={copyButton('cardNumber', 'card number')} {...field('cardNumber')} />
            <div className="grid grid-cols-2 gap-4">
              {renderText('expiryDate', 'Expiry date', { placeholder: 'MM/YY' })}
              <PasswordInput label="CVV" inputMode="numeric" {...field('cvv')} />
            </div>
            {renderText('cardholderName', 'Cardholder name')}
          </>
        );
      default:
        return renderArea('content', 'Content');
    }
  };

  const renderIdentity = (onTypeChange: (type: ItemType) => void) => (
    <>
      <div>
        <label htmlFor="item-name" className="field-label">Name</label>
        <input
          id="item-name"
          type="text"
          className="field"
          placeholder="e.g. Email"
          autoComplete="off"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          disabled={readOnly}
        />
      </div>
      <div>
        <label htmlFor="item-type" className="field-label">Type</label>
        <select id="item-type" className="field" value={formData.type} onChange={(e) => onTypeChange(e.target.value as ItemType)} disabled={readOnly}>
          {Object.entries(ITEM_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
    </>
  );

  const blankData = (type: ItemType): Record<string, string> => {
    if (type === 'password') return { username: '', password: '', url: '', notes: '' };
    if (type === 'note') return { notes: '' };
    if (type === 'card') return { cardNumber: '', expiryDate: '', cvv: '', cardholderName: '' };
    return { content: '' };
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  return (
    <div className="fade-in">
      <PageHeader title="Vault" lead="Passwords, cards, notes and anything else worth guarding.">
        <SearchField label="Search vault" value={searchTerm} onChange={setSearchTerm} />
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus className="h-5 w-5" aria-hidden="true" /> Add item
        </button>
      </PageHeader>

      {error && <Callout tone="error" className="mb-6">{error}</Callout>}

      <div className="panel">
        {isLoading && items.length === 0 ? (
          <Loader label="Unlocking your items…" />
        ) : filteredItems.length > 0 ? (
          <ul className="stagger divide-y divide-base-300">
            {filteredItems.map((item, i) => (
              <li key={item.id} style={{ '--i': Math.min(i, 12) } as React.CSSProperties}>
                <button
                  type="button"
                  className="row-link group flex w-full items-center gap-4 px-5 py-4 text-left"
                  onClick={() => openViewModal(item)}
                >
                  <ItemIcon type={item.type} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{item.name}</span>
                    <span className="block truncate text-sm text-base-content/70">
                      {(item.type === 'password' && item.data?.username) || (ITEM_LABELS[item.type] ?? item.type)}
                    </span>
                  </span>
                  <time className="hidden text-sm text-base-content/70 sm:block">{new Date(item.updatedAt).toLocaleDateString()}</time>
                  <ChevronRight className="h-4 w-4 text-base-content/50 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : searchTerm ? (
          <EmptyState title="Nothing by that name" mood="worried" action={<button type="button" className="btn-quiet" onClick={() => setSearchTerm('')}>Clear search</button>}>
            Clem looked everywhere. No item matches “{searchTerm}”.
          </EmptyState>
        ) : (
          <EmptyState title="Feed Clem a secret" action={<button type="button" className="btn btn-primary" onClick={openAddModal}>Add your first item</button>}>
            Your vault is empty. Start with the password you'd least like to lose.
          </EmptyState>
        )}
      </div>

      {showAddModal && (
        <Modal
          title="Add item"
          onClose={() => setShowAddModal(false)}
          busy={isLoading}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)} disabled={isLoading}>Cancel</button>
              <button type="submit" form="item-form" className="btn btn-primary" disabled={isLoading || !formData.name.trim()}>
                {isLoading && <Spinner />} Save item
              </button>
            </>
          }
        >
          <form id="item-form" className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleAddItem(); }}>
            {renderIdentity((type) => setFormData({ ...formData, type, data: blankData(type) }))}
            {renderFormFields()}
          </form>
        </Modal>
      )}

      {showViewModal && (
        <Modal
          title={isEditing ? 'Edit item' : formData.name}
          onClose={() => setShowViewModal(false)}
          busy={isLoading}
          actions={
            isEditing ? (
              <>
                <button type="button" className="btn btn-ghost" onClick={() => setIsEditing(false)} disabled={isLoading}>Cancel</button>
                <button type="submit" form="item-form" className="btn btn-primary" disabled={isLoading || !formData.name.trim()}>
                  {isLoading && <Spinner />} Save changes
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-ghost text-error" onClick={() => setShowDeleteModal(true)}>
                  <Trash2 className="h-5 w-5" aria-hidden="true" /> Delete
                </button>
                {/* Keyed: a reused DOM node would turn into the submit button mid-click. */}
                <button key="edit" type="button" className="btn btn-primary" onClick={() => setIsEditing(true)}>
                  <Edit className="h-5 w-5" aria-hidden="true" /> Edit
                </button>
              </>
            )
          }
        >
          <form id="item-form" className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (isEditing) handleUpdateItem(); }}>
            {renderIdentity((type) => setFormData({ ...formData, type }))}
            {renderFormFields()}
          </form>
        </Modal>
      )}

      {showDeleteModal && (
        <ConfirmModal title="Delete this item?" confirmLabel="Delete" busy={isLoading} onConfirm={handleDeleteItem} onClose={() => setShowDeleteModal(false)}>
          “{currentItem?.name}” will be gone for good. This can't be undone.
        </ConfirmModal>
      )}
    </div>
  );
};

export default VaultManager;
