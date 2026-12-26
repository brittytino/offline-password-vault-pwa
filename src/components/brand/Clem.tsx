import React, { useEffect, useRef } from 'react';

export type ClemMood = 'open' | 'peek' | 'shut' | 'happy' | 'sleep' | 'worried' | 'loading';

const OPENNESS: Record<ClemMood, number> = {
  open: 1,
  happy: 1.12,
  worried: 0.72,
  peek: 0.6,
  loading: 0.6,
  sleep: 0.5,
  shut: 0,
};

interface ClemProps {
  mood?: ClemMood;
  className?: string;
  /** Follow the pointer with their eyes. */
  watch?: boolean;
  /** Fixed gaze, -1..1 on each axis. Ignored while `watch` is on. */
  look?: [number, number];
  /** Accessible name. Leave out when Clem is decoration. */
  label?: string;
}

/**
 * Clem the clam: SecureVault's mascot.
 * Shut means locked, open means unlocked. The rig is plain SVG and CSS (see
 * index.css), so it costs no animation library and respects reduced motion.
 */
const Clem: React.FC<ClemProps> = ({ mood = 'open', className, watch = false, look, label }) => {
  const ref = useRef<SVGSVGElement>(null);
  const [lx, ly] = look ?? [0, 0];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gaze = (x: number, y: number) => {
      el.style.setProperty('--lx', String(x));
      el.style.setProperty('--ly', String(y));
    };
    gaze(lx, ly);
    if (!watch || !window.matchMedia('(pointer: fine)').matches) return;

    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height / 2);
        const reach = Math.max(Math.hypot(dx, dy), 160);
        gaze(dx / reach, dy / reach);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [watch, lx, ly]);

  const asleep = mood === 'sleep';
  const happy = mood === 'happy';

  return (
    <svg
      ref={ref}
      viewBox="0 -24 240 236"
      className={`clem ${className ?? ''}`}
      data-mood={mood}
      style={{ '--open': OPENNESS[mood] } as React.CSSProperties}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g className="clem-body">
        {/* feet */}
        <ellipse cx="88" cy="196" rx="19" ry="10" fill="#E0637F" />
        <ellipse cx="152" cy="196" rx="19" ry="10" fill="#E0637F" />

        {/* inside of the shell */}
        <g className="clem-dark">
          <path d="M34 132C30 84 66 52 120 52s90 32 86 80c-20 22-152 22-172 0Z" fill="#1B1547" />
          <path d="M52 132c10-22 34-26 68-26s58 4 68 26c-20 18-116 18-136 0Z" fill="#3A2468" />
        </g>

        {/* face */}
        <g className="clem-face">
          {asleep ? (
            <g fill="none" stroke="#FFF" strokeWidth="5" strokeLinecap="round">
              <path d="M76 110q14 10 28 0M136 110q14 10 28 0" />
            </g>
          ) : happy ? (
            <g fill="none" stroke="#FFF" strokeWidth="6" strokeLinecap="round">
              <path d="M76 112q14-20 28 0M136 112q14-20 28 0" />
            </g>
          ) : (
            <g className="clem-lids">
              <ellipse cx="90" cy="106" rx="18" ry="21" fill="#FFF" />
              <ellipse cx="150" cy="106" rx="18" ry="21" fill="#FFF" />
              <g className="clem-pupil">
                <circle cx="90" cy="107" r="10" fill="#10183A" />
                <circle cx="150" cy="107" r="10" fill="#10183A" />
                <circle cx="94" cy="103" r="3.5" fill="#FFF" />
                <circle cx="154" cy="103" r="3.5" fill="#FFF" />
              </g>
            </g>
          )}
          {mood === 'worried' ? (
            <path d="M112 124q8-7 16 0" fill="none" stroke="#FF9DB0" strokeWidth="4.5" strokeLinecap="round" />
          ) : (
            <path d="M111 118q9 9 18 0" fill="none" stroke="#FF9DB0" strokeWidth="4.5" strokeLinecap="round" />
          )}
        </g>

        {/* lower shell */}
        <path
          d="M28 126q15.3 15 30.7 0q15.3 15 30.6 0q15.4 15 30.7 0q15.3 15 30.7 0q15.3 15 30.6 0q15.4 15 30.7 0C212 172 172 198 120 198S28 172 28 126Z"
          fill="#F0839B"
        />
        <g fill="none" stroke="#DB607D" strokeWidth="4" strokeLinecap="round" opacity=".7">
          <path d="M60 144q8 24 28 38M91 146q5 24 14 40M120 146v42M149 146q-5 24-14 40M180 144q-8 24-28 38" />
        </g>
        <ellipse cx="54" cy="146" rx="9" ry="5" fill="#FFC4CF" opacity=".8" transform="rotate(24 54 146)" />

        {/* upper shell */}
        <g className="clem-top">
          <path
            d="M24 124C22 66 66 26 120 26s98 40 96 98q-16 17-32 0q-16 17-32 0q-16 17-32 0q-16 17-32 0q-16 17-32 0q-16 17-32 0Z"
            fill="#FF9DB0"
          />
          <g fill="none" stroke="#EE7892" strokeWidth="4" strokeLinecap="round">
            <path d="M58 116C62 84 84 56 106 42M89 118C92 88 102 60 113 44M120 118V46M151 118C148 88 138 60 127 44M182 116C178 84 156 56 134 42" />
          </g>
          <path d="M42 96C48 72 62 56 78 46" fill="none" stroke="#FFD9E0" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="120" cy="30" rx="17" ry="9" fill="#EE7892" />
        </g>

        {asleep && (
          <g fill="currentColor" fontFamily="Gabarito Variable, sans-serif" fontWeight="700">
            <text className="clem-z" x="196" y="52" fontSize="24">z</text>
            <text className="clem-z" x="212" y="30" fontSize="17" style={{ animationDelay: '1.2s' }}>z</text>
          </g>
        )}
      </g>
    </svg>
  );
};

export default Clem;
