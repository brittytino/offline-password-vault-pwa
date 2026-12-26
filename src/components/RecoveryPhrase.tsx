import React from 'react';
import { Copy } from 'lucide-react';
import { useNotification } from '../contexts/NotificationContext';

/** The twelve words, numbered, with a copy button. */
const RecoveryPhrase: React.FC<{ phrase: string; label?: string }> = ({ phrase, label = 'Recovery phrase' }) => {
  const { addNotification } = useNotification();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(phrase);
      addNotification({ type: 'success', message: `${label} copied to clipboard`, duration: 3000 });
    } catch {
      addNotification({ type: 'error', message: "Couldn't copy. Please write the words down.", duration: 5000 });
    }
  };
  return (
    <div>
      <ol className="stagger grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label={label}>
        {phrase.split(' ').map((word, i) => (
          <li key={i} style={{ '--i': i } as React.CSSProperties} className="flex items-baseline gap-2 rounded-xl border border-base-300 bg-base-100 px-3 py-2 font-mono text-sm">
            <span className="w-4 text-base-content/70">{i + 1}</span>
            {word}
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn-ghost btn-sm -ml-3 mt-2" onClick={copy}>
        <Copy className="h-4 w-4" aria-hidden="true" /> Copy words
      </button>
    </div>
  );
};

export default RecoveryPhrase;
