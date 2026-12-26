import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileText, Key, Lock, Plus } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { usePageTitle } from '../hooks/usePageTitle';
import ItemIcon, { ITEM_LABELS } from '../components/ui/ItemIcon';
import { Callout, EmptyState, Loader, PageHeader, PanelTitle } from '../components/ui/kit';

const ACTIONS = [
  { to: '/password-generator', label: 'Generate a password', icon: Lock },
  { to: '/secure-notes', label: 'Write a note', icon: FileText },
  { to: '/security-analyzer', label: 'Run a security check', icon: Key },
  { to: '/data-backup', label: 'Back up your vault', icon: Download },
];

const Dashboard: React.FC = () => {
  const { items, isLoading, error, refreshItems } = useData();
  usePageTitle('Dashboard');

  useEffect(() => {
    refreshItems();
  }, [refreshItems]);

  const passwords = items.filter((item) => item.type === 'password').length;
  const notes = items.filter((item) => item.type === 'note').length;
  const stats = [
    { label: 'Passwords', value: passwords, to: '/vault' },
    { label: 'Notes', value: notes, to: '/secure-notes' },
    { label: 'Cards and other', value: items.length - passwords - notes, to: '/vault' },
  ];

  // Get recent items (last 5)
  const recentItems = items.slice(0, 5);

  return (
    <div className="fade-in">
      <PageHeader title="Dashboard" lead="Everything you've tucked away, on this device.">
        <Link to="/vault" className="btn btn-primary"><Plus className="h-5 w-5" aria-hidden="true" /> Add item</Link>
      </PageHeader>

      {error && <Callout tone="error" className="mb-6">{error}</Callout>}

      <div className="panel mb-6 grid grid-cols-3 divide-x divide-base-300">
        {stats.map((stat) => (
          <Link key={stat.label} to={stat.to} className="row-link flex flex-col-reverse justify-end px-4 py-5 first:rounded-l-box last:rounded-r-box sm:px-7 sm:py-6">
            <span className="mt-1 text-sm text-base-content/70 sm:text-base">{stat.label}</span>
            <span className="font-display text-4xl font-bold tabular-nums sm:text-5xl">{stat.value}</span>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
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
                  <Icon className="h-[18px] w-[18px] text-primary" aria-hidden="true" />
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
