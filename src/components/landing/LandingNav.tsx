import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../brand/Logo';
import Modal from '../ui/Modal';
import ThemeToggle from '../ui/ThemeToggle';

const LINKS = [
  { href: '#app', label: 'The app' },
  { href: '#tools', label: 'Tools' },
  { href: '#how', label: 'How it works' },
  { href: '#questions', label: 'Questions' },
];

/** The main call to action knows whether this browser already has a vault. */
export const VaultButton: React.FC<{ className?: string }> = ({ className = 'btn btn-primary cta' }) => {
  const { isInitialized, isAuthenticated } = useAuth();
  return (
    <Link to={isAuthenticated ? '/dashboard' : '/unlock'} className={className}>
      {isAuthenticated ? 'Open your vault' : isInitialized ? 'Unlock your vault' : 'Create your vault'}
    </Link>
  );
};

const LandingNav: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [deep, setDeep] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const seam = document.getElementById('deep');
      setDeep(!!seam && seam.getBoundingClientRect().top < 72);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    // Below the drop-off the bar switches to the dark theme along with the water.
    <header
      data-theme={deep ? 'dark' : undefined}
      className={`sticky top-0 z-40 border-b text-base-content transition-colors duration-300 ${
        deep ? 'border-deep-line bg-deep' : scrolled ? 'border-base-300 bg-base-100' : 'border-transparent !bg-transparent'
      }`}
    >
      <div className="wrap flex h-[4.5rem] items-center justify-between">
        <Link to="/" onClick={() => window.scrollTo({ top: 0 })} aria-label="SecureVault home"><Logo /></Link>
        <nav aria-label="Main" className="hidden gap-1 md:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="rounded-lg px-3.5 py-2 font-medium text-base-content/80 transition-colors hover:bg-base-300/60 hover:text-base-content">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <VaultButton className="btn btn-primary hidden sm:inline-flex" />
          <button type="button" className="btn btn-circle btn-ghost md:hidden" onClick={() => setIsMenuOpen(true)} aria-label="Open menu" aria-haspopup="dialog">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <Modal title="Menu" onClose={() => setIsMenuOpen(false)}>
          <nav aria-label="Main" className="pb-4">
            <ul className="mb-5">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      // Close first: the dialog locks page scrolling.
                      e.preventDefault();
                      setIsMenuOpen(false);
                      requestAnimationFrame(() => document.querySelector(link.href)?.scrollIntoView());
                    }}
                    className="block border-b border-base-300 py-4 font-display text-2xl font-bold"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <VaultButton className="btn btn-primary w-full" />
          </nav>
        </Modal>
      )}
    </header>
  );
};

export default LandingNav;
