import React, { useState, useEffect } from 'react';
import { Edit, Plus, Trash2, X } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useNotification } from '../contexts/NotificationContext';
import { usePageTitle } from '../hooks/usePageTitle';
import ConfirmModal from '../components/ui/ConfirmModal';
import Modal from '../components/ui/Modal';
import SearchField from '../components/ui/SearchField';
import { Callout, EmptyState, Loader, PageHeader, Spinner } from '../components/ui/kit';

interface NoteFormData {
  title: string;
  content: string;
  tags: string[];
}

// Notes added from the Vault page keep their text under `notes`.
const noteText = (data: { content?: string; notes?: string }) => data.content ?? data.notes ?? '';

const SecureNotes: React.FC = () => {
  const { items, isLoading, error, createItem, updateItem, deleteItem, refreshItems } = useData();
  const { addNotification } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentNote, setCurrentNote] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [formData, setFormData] = useState<NoteFormData>({
    title: '',
    content: '',
    tags: [],
  });

  // Get only note items
  const notes = items.filter(item => item.type === 'note');

  useEffect(() => {
    refreshItems();
  }, [refreshItems]);

  // Filter notes based on search term
  const filteredNotes = notes.filter(
    (note) =>
      note.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      noteText(note.data).toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.data.tags?.some((tag: string) => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      tags: [],
    });
    setTagInput('');
  };

  const handleAddNote = async () => {
    if (!formData.title.trim()) {
      addNotification({
        type: 'error',
        message: 'Please enter a title for your note',
        duration: 3000,
      });
      return;
    }

    const success = await createItem({
      name: formData.title,
      type: 'note',
      data: {
        content: formData.content,
        tags: formData.tags,
        createdAt: Date.now(),
      },
    });

    if (success) {
      resetForm();
      setShowAddModal(false);
      addNotification({
        type: 'success',
        message: 'Note created successfully',
        duration: 3000,
      });
    }
  };

  const handleUpdateNote = async () => {
    if (!currentNote || !formData.title.trim()) {
      addNotification({
        type: 'error',
        message: 'Please enter a title for your note',
        duration: 3000,
      });
      return;
    }

    const success = await updateItem(currentNote.id, {
      name: formData.title,
      type: 'note',
      data: {
        ...currentNote.data,
        content: formData.content,
        tags: formData.tags,
        updatedAt: Date.now(),
      },
    });

    if (success) {
      setShowViewModal(false);
      setIsEditing(false);
      addNotification({
        type: 'success',
        message: 'Note updated successfully',
        duration: 3000,
      });
    }
  };

  const handleDeleteNote = async () => {
    if (!currentNote) return;
    
    const success = await deleteItem(currentNote.id);
    if (success) {
      setShowDeleteModal(false);
      setShowViewModal(false);
      addNotification({
        type: 'success',
        message: 'Note deleted successfully',
        duration: 3000,
      });
    }
  };

  const openViewModal = (note: any) => {
    setCurrentNote(note);
    setFormData({
      title: note.name,
      content: noteText(note.data),
      tags: note.data.tags || [],
    });
    setIsEditing(false);
    setShowViewModal(true);
  };

  const addTag = () => {
    if (!tagInput.trim()) return;
    
    if (!formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      });
    }
    
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove),
    });
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  usePageTitle('Notes');

  const readOnly = showViewModal && !isEditing;

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const renderForm = (onSubmit: () => void) => (
    <form id="note-form" className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <div>
        <label htmlFor="note-title" className="field-label">Title</label>
        <input id="note-title" type="text" autoComplete="off" className="field" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} disabled={readOnly} />
      </div>
      <div>
        <label htmlFor="note-content" className="field-label">Note</label>
        <textarea id="note-content" className="field min-h-52 leading-relaxed" value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} disabled={readOnly} />
      </div>
      {!readOnly && (
        <div>
          <label htmlFor="note-tags" className="field-label">Tags</label>
          <div className="flex gap-2">
            <input
              id="note-tags"
              type="text"
              autoComplete="off"
              placeholder="Type a tag, then Enter"
              className="field"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              }}
            />
            <button type="button" className="btn-quiet" onClick={addTag} aria-label="Add tag"><Plus className="h-5 w-5" /></button>
          </div>
        </div>
      )}
      {formData.tags.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {formData.tags.map((tag) => (
            <li key={tag} className="flex animate-enter items-center gap-1 rounded-lg bg-secondary/25 px-2.5 py-1 text-sm font-medium">
              {tag}
              {!readOnly && (
                <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove tag ${tag}`} className="-mr-1 rounded p-1 hover:bg-secondary/40">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {readOnly && currentNote && (
        <p className="hint">Created {formatDate(currentNote.createdAt)}. Last updated {formatDate(currentNote.updatedAt)}.</p>
      )}
    </form>
  );

  return (
    <div className="fade-in">
      <PageHeader title="Notes" lead="For the things that don't fit in a password field.">
        <SearchField label="Search notes" value={searchTerm} onChange={setSearchTerm} />
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus className="h-5 w-5" aria-hidden="true" /> New note
        </button>
      </PageHeader>

      {error && <Callout tone="error" className="mb-6">{error}</Callout>}

      {isLoading && items.length === 0 ? (
        <Loader label="Unlocking your notes…" />
      ) : filteredNotes.length > 0 ? (
        <ul className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredNotes.map((note, i) => (
            <li key={note.id} style={{ '--i': Math.min(i, 12) } as React.CSSProperties}>
              <button
                type="button"
                className="panel flex h-full w-full flex-col items-start p-5 text-left transition duration-200 ease-out hover:-translate-y-1 hover:shadow-lift"
                onClick={() => openViewModal(note)}
              >
                <h2 className="text-lg font-bold">{note.name}</h2>
                <p className="mt-1.5 line-clamp-3 text-base-content/75">{noteText(note.data) || 'No content'}</p>
                {note.data.tags?.length > 0 && (
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {note.data.tags.map((tag: string) => (
                      <span key={tag} className="rounded-md bg-secondary/25 px-2 py-0.5 text-sm font-medium">{tag}</span>
                    ))}
                  </span>
                )}
                <time className="mt-auto pt-4 text-sm text-base-content/65">{formatDate(note.updatedAt)}</time>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="panel">
          {searchTerm ? (
            <EmptyState title="No note says that" mood="worried" action={<button type="button" className="btn-quiet" onClick={() => setSearchTerm('')}>Clear search</button>}>
              Clem checked titles, text and tags for “{searchTerm}”.
            </EmptyState>
          ) : (
            <EmptyState title="Go on, whisper it" action={<button type="button" className="btn btn-primary" onClick={openAddModal}>Write your first note</button>}>
              Recovery codes, the alarm PIN, the good hiding spot. Clem won't repeat it.
            </EmptyState>
          )}
        </div>
      )}

      {showAddModal && (
        <Modal
          wide
          title="New note"
          onClose={() => setShowAddModal(false)}
          busy={isLoading}
          actions={
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)} disabled={isLoading}>Cancel</button>
              <button type="submit" form="note-form" className="btn btn-primary" disabled={isLoading}>{isLoading && <Spinner />} Save note</button>
            </>
          }
        >
          {renderForm(handleAddNote)}
        </Modal>
      )}

      {showViewModal && (
        <Modal
          wide
          title={isEditing ? 'Edit note' : formData.title}
          onClose={() => setShowViewModal(false)}
          busy={isLoading}
          actions={
            isEditing ? (
              <>
                <button type="button" className="btn btn-ghost" onClick={() => setIsEditing(false)} disabled={isLoading}>Cancel</button>
                <button type="submit" form="note-form" className="btn btn-primary" disabled={isLoading}>{isLoading && <Spinner />} Save changes</button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-ghost text-error" onClick={() => setShowDeleteModal(true)}><Trash2 className="h-5 w-5" aria-hidden="true" /> Delete</button>
                {/* Keyed: a reused DOM node would turn into the submit button mid-click. */}
                <button key="edit" type="button" className="btn btn-primary" onClick={() => setIsEditing(true)}><Edit className="h-5 w-5" aria-hidden="true" /> Edit</button>
              </>
            )
          }
        >
          {renderForm(() => { if (isEditing) handleUpdateNote(); })}
        </Modal>
      )}

      {showDeleteModal && (
        <ConfirmModal title="Delete this note?" confirmLabel="Delete" busy={isLoading} onConfirm={handleDeleteNote} onClose={() => setShowDeleteModal(false)}>
          “{currentNote?.name}” will be gone for good. This can't be undone.
        </ConfirmModal>
      )}
    </div>
  );
};

export default SecureNotes;
