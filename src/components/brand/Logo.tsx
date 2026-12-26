import React from 'react';

/** The closed shell: Clem reduced to a mark. */
export const LogoMark: React.FC<{ className?: string }> = ({ className = 'h-8 w-8' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path d="M3 17C3 9 8.6 4 16 4s13 5 13 13q-2.2 2.4-4.3 0-2.2 2.4-4.4 0-2.1 2.4-4.3 0-2.2 2.4-4.3 0-2.2 2.4-4.4 0Q5.200 19.400 3 17Z" fill="#FF9DB0" />
    <path d="M11.700 14.500C12 11 13.500 8 15 6.500M20.300 14.500C20 11 18.500 8 17 6.500" stroke="#EE7892" strokeWidth="1.400" strokeLinecap="round" fill="none" />
    <path d="M4 20.500q2 1.600 4 0 2 1.600 4 0 2 1.600 4 0 2 1.600 4 0 2 1.600 4 0 2 1.600 4 0C27.300 25.600 22.500 28.500 16 28.500S4.700 25.600 4 20.500Z" fill="#EE7892" />
  </svg>
);

const Logo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight ${className}`}>
    <LogoMark />
    SecureVault
  </span>
);

export default Logo;
