import React from 'react';
import { Archive, CreditCard, FileText, Key } from 'lucide-react';

export const ITEM_LABELS: Record<string, string> = {
  password: 'Password',
  note: 'Secure note',
  card: 'Payment card',
  other: 'Other',
};

const ICONS: Record<string, typeof Key> = { password: Key, note: FileText, card: CreditCard };

const TINTS: Record<string, string> = {
  password: 'bg-accent/10 text-accent',
  note: 'bg-warning/10 text-warning',
  card: 'bg-success/10 text-success',
};

const ItemIcon: React.FC<{ type: string }> = ({ type }) => {
  const Icon = ICONS[type] ?? Archive;
  return (
    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${TINTS[type] ?? 'bg-base-content/10'}`}>
      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
    </span>
  );
};

export default ItemIcon;
