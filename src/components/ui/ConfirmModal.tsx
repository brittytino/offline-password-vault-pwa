import React from 'react';
import Modal from './Modal';
import { Spinner } from './kit';
import Clem from '../brand/Clem';

interface ConfirmModalProps {
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  busy?: boolean;
  children: React.ReactNode;
}

/** For anything that can't be undone. */
const ConfirmModal: React.FC<ConfirmModalProps> = ({ title, confirmLabel, onConfirm, onClose, busy, children }) => (
  <Modal
    title={title}
    onClose={onClose}
    busy={busy}
    actions={
      <>
        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="button" className="btn btn-error" onClick={onConfirm} disabled={busy}>
          {busy && <Spinner />} {confirmLabel}
        </button>
      </>
    }
  >
    <div className="flex items-center gap-5">
      <Clem mood="worried" className="w-20 shrink-0" />
      <p>{children}</p>
    </div>
  </Modal>
);

export default ConfirmModal;
