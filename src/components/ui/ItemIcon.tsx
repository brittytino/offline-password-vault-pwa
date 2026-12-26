import React from 'react';
import { Archive, CreditCard, FileText, Key } from 'lucide-react';

export const ITEM_LABELS: Record<string, string> = {
  password: 'Password',
  note: 'Secure note',
  card: 'Payment card',
  other: 'Other',
};

const ICONS: Record<string, typeof Key> = { password: Key, note: FileText, card: CreditCard };

const ItemIcon: React.FC<{ type: string }> = ({ type }) => {
  const Icon = ICONS[type] ?? Archive;
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
    </span>
  );
};

export default ItemIcon;
