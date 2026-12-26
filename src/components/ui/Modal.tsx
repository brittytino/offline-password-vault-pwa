import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  /** Buttons, right-aligned under the content. */
  actions?: React.ReactNode;
  wide?: boolean;
  /** Stops Escape, the backdrop and the close button while work is running. */
  busy?: boolean;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Open dialogs, topmost last, so stacked dialogs do not all answer Escape. */
const stack: HTMLElement[] = [];

const Modal: React.FC<ModalProps> = ({ title, onClose, children, actions, wide, busy }) => {
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef({ onClose, busy });
  latest.current = { onClose, busy };

  useEffect(() => {
    const el = box.current!;
    const returnTo = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    stack.push(el);
    document.body.style.overflow = 'hidden';
    (el.querySelector<HTMLElement>('[data-body] :is(input, textarea, select):not([disabled])') ?? el).focus();

    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== el) return;
      if (e.key === 'Escape' && !latest.current.busy) latest.current.onClose();
      if (e.key !== 'Tab') return;
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === el || !el.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !el.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.splice(stack.indexOf(el), 1);
      document.body.style.overflow = previousOverflow;
      returnTo?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-[fade_.2s_ease-out] items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`flex max-h-[92dvh] w-full animate-enter flex-col rounded-t-3xl bg-base-100 shadow-lift outline-none sm:rounded-[1.75rem] sm:border sm:border-base-300 ${
          wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'
        }`}
      >
        <header className="flex items-center justify-between gap-4 px-6 pb-2 pt-5">
          <h2 id={titleId} className="text-2xl font-medium tracking-tight">{title}</h2>
          <button type="button" className="btn btn-circle btn-ghost btn-sm -mr-2" onClick={onClose} disabled={busy} aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </header>
        <div data-body className="space-y-4 overflow-y-auto px-6 py-3">{children}</div>
        {actions && <footer className="flex flex-wrap justify-end gap-2 px-6 pb-6 pt-3">{actions}</footer>}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
