import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../brand/Logo';
import Modal from '../ui/Modal';

const LINKS = [
  { href: '#how', label: 'How it works' },
  { href: '#app', label: 'The app' },
  { href: '#tools', label: 'Tools' },
  { href: '#questions', label: 'Questions' },
];

/** The main call to action knows whether this browser already has a vault. */
export const VaultButton: React.FC<{ className?: string }> = ({ className = 'cta-light cta' }) => {
  const { isInitialized, isAuthenticated } = useAuth();
  return (
    <Link to={isAuthenticated ? '/dashboard' : '/unlock'} className={className}>
      {isAuthenticated ? 'Open your vault' : isInitialized ? 'Unlock your vault' : 'Create your vault'}
    </Link>
  );
};

/** A bar at the top that gathers into a floating pill once you scroll. */
const LandingNav: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3">
      <div
        className={`flex h-16 w-full items-center justify-between rounded-full border pl-5 pr-2.5 transition-all duration-700 ease-out ${
          scrolled ? 'max-w-3xl border-night-line bg-night-2 shadow-lift' : 'max-w-7xl border-transparent'
        }`}
      >
        <a href="#top" aria-label="SecureVault, back to top"><Logo /></a>
        <nav aria-label="Main" className="hidden md:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="rounded-full px-3.5 py-2 font-medium text-haze transition-colors duration-200 hover:text-moon">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <VaultButton className="cta-light hidden h-11 min-h-0 rounded-full px-5 sm:inline-flex" />
          <button type="button" className="btn btn-circle btn-ghost h-11 min-h-0 w-11 md:hidden" onClick={() => setIsMenuOpen(true)} aria-label="Open menu" aria-haspopup="dialog">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <Modal title="Menu" onClose={() => setIsMenuOpen(false)}>
          <nav aria-label="Main" className="pb-4">
            <ul className="mb-6">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={() => setIsMenuOpen(false)} className="block border-b border-base-300 py-4 text-3xl font-medium tracking-tight">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <VaultButton className="cta-light cta w-full" />
          </nav>
        </Modal>
      )}
    </header>
  );
};

export default LandingNav;
