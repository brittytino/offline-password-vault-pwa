import React, { useEffect, useRef } from 'react';
import type { ClemMood } from './clemScene';

export type { ClemMood };

interface ClemProps {
  mood?: ClemMood;
  className?: string;
  /** Lean gently towards the pointer. */
  watch?: boolean;
  /** Accessible name. Leave out when Clem is decoration. */
  label?: string;
}

/**
 * Clem the clam, SecureVault's mascot: shut means locked, open means unlocked.
 * These are stills of the 3D model (clemScene.ts), for the many places that
 * don't need it live. Use Clem3D where Clem is the centre of attention.
 */
const Clem: React.FC<ClemProps> = ({ mood = 'open', className = '', watch = false, label }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !watch || !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - box.left - box.width / 2) / 500));
      const y = Math.max(-1, Math.min(1, (e.clientY - box.top - box.height / 2) / 500));
      el.style.transform = `perspective(600px) rotateY(${x * 18}deg) rotateX(${-y * 12}deg)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [watch]);

  const still = (name: string, alt = '') => (
    <img key={name} src={`/clem/${name}.webp`} alt={alt} width={465} height={489} draggable={false} className="clem-img col-start-1 row-start-1 h-auto w-full" />
  );

  return (
    <div ref={ref} className={`grid transition-transform duration-300 ease-out ${mood === 'loading' ? 'clem-chew' : ''} ${className}`} aria-hidden={label ? undefined : true}>
      {mood === 'loading' ? [still('shut'), still('peek')] : still(mood, label)}
    </div>
  );
};

export default Clem;
