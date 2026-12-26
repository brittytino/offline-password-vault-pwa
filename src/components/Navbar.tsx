import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, Database, Download, FileText, Key, Lock, LogOut, Menu, UserCircle, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Logo from './brand/Logo';
import Modal from './ui/Modal';
import ThemeToggle from './ui/ThemeToggle';

const GROUPS = [
  {
    title: 'Your things',
    links: [
      { to: '/dashboard', label: 'Dashboard', icon: Database },
      { to: '/vault', label: 'Vault', icon: Key },
      { to: '/secure-notes', label: 'Notes', icon: FileText },
      { to: '/password-generator', label: 'Generator', icon: Lock },
    ],
  },
  {
    title: 'Security',
    links: [
      { to: '/security-analyzer', label: 'Security check', icon: AlertTriangle },
      { to: '/data-backup', label: 'Backup & restore', icon: Download },
      { to: '/emergency-access', label: 'Emergency access', icon: Users },
      { to: '/settings', label: 'Settings', icon: UserCircle },
    ],
  },
];

const NavLinks: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const { pathname } = useLocation();
  const list = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  // One highlight that glides to the current page.
  useLayoutEffect(() => {
    const current = list.current!.querySelector<HTMLElement>('[aria-current]');
    marker.current!.style.opacity = current ? '1' : '0';
    if (!current) return;
    marker.current!.style.height = `${current.offsetHeight}px`;
    marker.current!.style.transform = `translateY(${current.offsetTop}px)`;
  }, [pathname]);

  return (
    <div ref={list} className="relative space-y-7">
      <span ref={marker} aria-hidden="true" className="absolute inset-x-0 top-0 rounded-2xl bg-primary transition duration-500 ease-out" />
      {GROUPS.map((group) => (
        <div key={group.title}>
          <h2 className="mb-2 px-3.5 font-sans text-sm font-medium text-base-content/60">{group.title}</h2>
          <ul className="space-y-0.5">
            {group.links.map(({ to, label, icon: Icon }) => {
              const active = pathname === to;
              return (
                <li key={to}>
                  <Link
                    to={to}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 font-medium transition-colors duration-300 ${
                      active ? 'text-primary-content' : 'text-base-content/75 hover:text-base-content'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
};

/** App navigation: a sidebar on wide screens, a tab bar plus sheet on small ones. */
const Navbar: React.FC = () => {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const inMenu = GROUPS[1].links.some((link) => link.to === pathname);

  const tab = (active: boolean) =>
    `flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors ${active ? 'text-accent' : 'text-base-content/70'}`;

  return (
    <>
      <aside className="panel sticky top-4 my-4 ml-4 hidden h-[calc(100dvh-2rem)] w-64 shrink-0 flex-col p-4 lg:flex">
        <Link to="/dashboard" className="mb-8 px-2.5 pt-1.5"><Logo /></Link>
        <nav aria-label="App" className="-mx-1 flex-1 overflow-y-auto px-1">
          <NavLinks />
        </nav>
        <div className="flex items-center justify-between border-t border-base-300 pt-4">
          <button type="button" onClick={logout} className="btn btn-ghost gap-3 px-3">
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" /> Lock vault
          </button>
          <ThemeToggle />
        </div>
      </aside>

      <header className="flex items-center justify-between px-5 pt-4 lg:hidden">
        <Link to="/dashboard"><Logo /></Link>
        <ThemeToggle className="-mr-3" />
      </header>

      <nav aria-label="App" className="fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-40 rounded-3xl border border-base-300 bg-base-100 shadow-lift lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {GROUPS[0].links.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link to={to} aria-current={pathname === to ? 'page' : undefined} className={tab(pathname === to)}>
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label === 'Dashboard' ? 'Home' : label}
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => setIsMenuOpen(true)} aria-haspopup="dialog" className={`w-full ${tab(inMenu)}`}>
              <Menu className="h-5 w-5" aria-hidden="true" />
              More
            </button>
          </li>
        </ul>
      </nav>

      {isMenuOpen && (
        <Modal title="Menu" onClose={() => setIsMenuOpen(false)}>
          <nav aria-label="All pages" className="space-y-6 pb-2">
            <NavLinks onNavigate={() => setIsMenuOpen(false)} />
            <button type="button" onClick={logout} className="btn-quiet w-full">
              <LogOut className="h-[18px] w-[18px]" aria-hidden="true" /> Lock vault
            </button>
          </nav>
        </Modal>
      )}
    </>
  );
};

export default Navbar;
