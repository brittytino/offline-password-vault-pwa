import React from 'react';
import { strengthLabel } from '../../utils/password';

/** Ten pearls that fill up as a password gets stronger. */
const StrengthMeter: React.FC<{ value: number }> = ({ value }) => {
  const filled = Math.round(value / 10);
  const tone = value < 30 ? 'bg-error' : value < 60 ? 'bg-warning' : value < 80 ? 'bg-info' : 'bg-success';
  return (
    <div className="flex items-center gap-4">
      <div role="meter" aria-label="Password strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={strengthLabel(value)} className="flex gap-1.5">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            style={{ transitionDelay: `${i * 25}ms` }}
            className={`h-3 w-3 rounded-full transition duration-300 ${i < filled ? tone : 'scale-75 bg-base-300'}`}
          />
        ))}
      </div>
      <span className="text-sm font-semibold">{strengthLabel(value)}</span>
    </div>
  );
};

export default StrengthMeter;
