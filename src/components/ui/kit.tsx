import React from 'react';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';
import Clem, { type ClemMood } from '../brand/Clem';

/* Small presentational pieces shared by every page of the app. */

export const PageHeader: React.FC<{ title: string; lead?: string; children?: React.ReactNode }> = ({ title, lead, children }) => (
  <header className="mb-9 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
    <div>
      <h1 className="text-4xl font-medium tracking-[-.04em] sm:text-5xl">{title}</h1>
      {lead && <p className="mt-2 max-w-prose text-lg text-base-content/70">{lead}</p>}
    </div>
    {children && <div className="flex flex-col gap-2 sm:flex-row">{children}</div>}
  </header>
);

/** A dark card whose edge lights up near the pointer. */
export const Spot: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <article
    className={`spot ${className}`}
    onPointerMove={(e) => {
      const box = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--mx', `${e.clientX - box.left}px`);
      e.currentTarget.style.setProperty('--my', `${e.clientY - box.top}px`);
    }}
  >
    {children}
  </article>
);

export interface Segment {
  id: string;
  label: string;
  count?: number;
}

/** Filter pills. */
export const Segments: React.FC<{ label: string; options: Segment[]; value: string; onChange: (id: string) => void }> = ({ label, options, value, onChange }) => (
  <div role="group" aria-label={label} className="-mx-5 mb-6 flex gap-1.5 overflow-x-auto px-5 py-1 sm:mx-0 sm:px-0">
    {options.map(({ id, label: text, count }) => (
      <button
        key={id}
        type="button"
        aria-pressed={id === value}
        onClick={() => onChange(id)}
        className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 font-medium transition duration-200 ${
          id === value ? 'border-primary bg-primary text-primary-content' : 'border-base-300 bg-base-100 hover:border-base-content/40'
        }`}
      >
        {text}
        {count !== undefined && <span className="text-sm tabular-nums opacity-75">{count}</span>}
      </button>
    ))}
  </div>
);

export const PanelTitle: React.FC<{ children: React.ReactNode; action?: React.ReactNode }> = ({ children, action }) => (
  <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
    <h2 className="text-lg font-semibold">{children}</h2>
    {action}
  </div>
);

const TONES = {
  info: { icon: Info, className: 'border-info/25 bg-info/10', iconClass: 'text-info' },
  success: { icon: CheckCircle, className: 'border-success/25 bg-success/10', iconClass: 'text-success' },
  warning: { icon: AlertTriangle, className: 'border-warning/30 bg-warning/10', iconClass: 'text-warning' },
  error: { icon: AlertTriangle, className: 'border-error/30 bg-error/10', iconClass: 'text-error' },
};

export const Callout: React.FC<{ tone: keyof typeof TONES; children: React.ReactNode; className?: string }> = ({ tone, children, className = '' }) => {
  const { icon: Icon, className: toneClass, iconClass } = TONES[tone];
  return (
    <div role={tone === 'error' ? 'alert' : undefined} className={`flex gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed ${toneClass} ${className}`}>
      <Icon className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${iconClass}`} aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
};

export const Loader: React.FC<{ label: string; className?: string }> = ({ label, className = 'py-14' }) => (
  <div role="status" className={`flex flex-col items-center gap-3 ${className}`}>
    <Clem mood="loading" className="w-24" />
    <p className="text-sm font-medium text-base-content/70">{label}</p>
  </div>
);

export const EmptyState: React.FC<{ title: string; children: React.ReactNode; mood?: ClemMood; action?: React.ReactNode }> = ({
  title,
  children,
  mood = 'open',
  action,
}) => (
  <div className="flex flex-col items-center px-6 py-12 text-center">
    <Clem mood={mood} watch className="mb-5 w-32" />
    <h3 className="text-xl font-semibold">{title}</h3>
    <p className="mt-1.5 max-w-sm text-base-content/70">{children}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export const Spinner: React.FC = () => <span className="loading loading-spinner loading-sm" aria-hidden="true" />;
