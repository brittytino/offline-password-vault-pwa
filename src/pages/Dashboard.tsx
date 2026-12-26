import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileText, Key, Lock, Plus } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import Clem3D from '../components/brand/Clem3D';
import { hasRecoveryPhrase } from '../utils/keyring';
import { measureStrength } from '../utils/password';
import { usePageTitle } from '../hooks/usePageTitle';
import ItemIcon, { ITEM_LABELS } from '../components/ui/ItemIcon';
import { Callout, EmptyState, Loader, PanelTitle } from '../components/ui/kit';

const ACTIONS = [
  { to: '/password-generator', label: 'Generate a password', icon: Lock },
  { to: '/secure-notes', label: 'Write a note', icon: FileText },
  { to: '/security-analyzer', label: 'Run a security check', icon: Key },
  { to: '/data-backup', label: 'Back up your vault', icon: Download },
];

const Dashboard: React.FC = () => {
  const { items, isLoading, error, refreshItems } = useData();
  const [needsPhrase, setNeedsPhrase] = useState(false);
  usePageTitle('Dashboard');

  useEffect(() => {
    hasRecoveryPhrase().then((has) => setNeedsPhrase(!has), () => {});
  }, []);

  useEffect(() => {
    refreshItems();
  }, [refreshItems]);

  const passwords = items.filter((item) => item.type === 'password');
  const notes = items.filter((item) => item.type === 'note').length;
  const stats = [
    { label: 'Passwords', value: passwords.length, to: '/vault' },
    { label: 'Notes', value: notes, to: '/secure-notes' },
    { label: 'Cards and other', value: items.length - passwords.length - notes, to: '/vault' },
  ];

  // Same threshold as the generator's own warning.
  const weak = passwords.filter((item) => item.data?.password && measureStrength(item.data.password) < 60).length;

  // Get recent items (last 5)
  const recentItems = items.slice(0, 5);

  return (
    <div className="fade-in">
      {error && <Callout tone="error" className="mb-6">{error}</Callout>}
      {needsPhrase && (
        <Callout tone="warning" className="mb-4">
          If you forget your master password, there is no way back in yet. <Link to="/settings" className="font-semibold underline underline-offset-4">Create a recovery phrase</Link>
        </Callout>
      )}

      <section className="stage mb-4 grid lg:min-h-[24rem] lg:grid-cols-[1.25fr_1fr]">
        <div className="relative z-10 flex flex-col justify-between gap-10 p-6 sm:p-10">
          <div>
            <h1 className="text-lg font-medium text-haze">Dashboard</h1>
            <p className="mt-3 max-w-lg font-display text-[clamp(2.5rem,5vw,4.25rem)] font-medium leading-[.98] tracking-[-.045em]">
              {items.length === 0 ? 'Clem is ready for your first secret.' : `${items.length} ${items.length === 1 ? 'secret' : 'secrets'}, safe and sound.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/vault" className="cta-light cta"><Plus className="h-5 w-5" aria-hidden="true" /> Add item</Link>
            <Link to="/security-analyzer" className="cta-line cta">{weak > 0 ? `Fix ${weak} weak ${weak === 1 ? 'password' : 'passwords'}` : 'Run a security check'}</Link>
          </div>
        </div>
        <Clem3D mood={isLoading && items.length === 0 ? 'loading' : weak > 0 ? 'open' : 'happy'} className="h-60 lg:h-auto" />
      </section>

      <div className="stagger mb-4 grid grid-cols-3 gap-2 sm:gap-4">
        {stats.map((stat, i) => (
          <Link key={stat.label} to={stat.to} style={{ '--i': i } as React.CSSProperties} className="tile flex flex-col-reverse justify-end p-4 sm:p-6">
            <span className="mt-2 text-sm text-base-content/70 sm:text-base">{stat.label}</span>
            <span className="font-display text-5xl font-medium leading-none tabular-nums tracking-[-.05em] sm:text-7xl">{stat.value}</span>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <section className="panel p-6">
          <PanelTitle>Recently updated</PanelTitle>
          {isLoading && items.length === 0 ? (
            <Loader label="Unlocking your items…" className="py-8" />
          ) : recentItems.length > 0 ? (
            <ul className="stagger -mx-3">
              {recentItems.map((item, i) => (
                <li key={item.id} style={{ '--i': i } as React.CSSProperties}>
                  <Link to={item.type === 'note' ? '/secure-notes' : '/vault'} className="row-link flex items-center gap-4 rounded-xl px-3 py-2.5">
                    <ItemIcon type={item.type} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{item.name}</span>
                      <span className="block text-sm text-base-content/70">{ITEM_LABELS[item.type] ?? item.type}</span>
                    </span>
                    <time className="text-sm text-base-content/70">{new Date(item.updatedAt).toLocaleDateString()}</time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Clem is hungry" action={<Link to="/vault" className="btn btn-primary">Add your first item</Link>}>
              Nothing in here yet. Passwords, notes and cards all go down well.
            </EmptyState>
          )}
        </section>

        <section className="panel p-6">
          <PanelTitle>Next up</PanelTitle>
          <ul className="-mx-3">
            {ACTIONS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link to={to} className="row-link group flex items-center gap-3 rounded-xl px-3 py-3 font-medium">
                  <Icon className="h-[18px] w-[18px] text-accent" aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  <ArrowRight className="h-4 w-4 text-base-content/50 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
