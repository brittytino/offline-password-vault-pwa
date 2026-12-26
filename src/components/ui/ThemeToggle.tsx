import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" onClick={toggleTheme} className={`btn btn-circle btn-ghost ${className}`} aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}>
      <span key={theme} className="animate-enter">{dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</span>
    </button>
  );
};

export default ThemeToggle;
