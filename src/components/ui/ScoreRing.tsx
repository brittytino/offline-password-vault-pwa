import React from 'react';

const R = 52;
const LENGTH = 2 * Math.PI * R;

/** A 0-100 score as a ring that eases to its new value. */
const ScoreRing: React.FC<{ score: number; className?: string }> = ({ score, className = 'w-32 text-sm' }) => (
  <div role="img" aria-label={`Security score ${score} percent`} className={`relative shrink-0 ${className}`}>
    <svg viewBox="0 0 120 120" className="-rotate-90">
      <circle cx="60" cy="60" r={R} fill="none" strokeWidth="8" className="stroke-current opacity-15" />
      <circle
        cx="60"
        cy="60"
        r={R}
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={LENGTH}
        strokeDashoffset={LENGTH * (1 - score / 100)}
        className={`transition-[stroke-dashoffset,stroke] duration-700 ease-out ${score >= 80 ? 'stroke-success' : score >= 60 ? 'stroke-warning' : 'stroke-error'}`}
      />
    </svg>
    <span className="absolute inset-0 grid place-items-center font-display text-[2.75em] font-medium leading-none tracking-tight tabular-nums">{score}</span>
  </div>
);

export default ScoreRing;
