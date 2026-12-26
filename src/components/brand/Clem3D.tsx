import React, { useEffect, useRef, useState } from 'react';
import Clem, { type ClemMood } from './Clem';
import type { ClemScene } from './clemScene';

/** Clem, live. Shows the still until 3D is ready, or for good where it isn't available. */
const Clem3D: React.FC<{ mood: ClemMood; className?: string; label?: string }> = ({ mood, className = '', label }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ClemScene | null>(null);
  const latest = useRef(mood);
  latest.current = mood;
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = canvas.current!;
    let cancelled = false;
    let stop = () => {};
    import('./clemScene')
      .then(({ ClemScene }) => {
        if (cancelled) return;
        const clem = new ClemScene(el, { pearls: 9, pose: { scale: 1, y: -0.06, tilt: 0.1 } });
        clem.mood = latest.current;
        scene.current = clem;
        const fit = new ResizeObserver(() => el.clientWidth && clem.resize(el.clientWidth, el.clientHeight));
        fit.observe(el);
        const onMove = (e: PointerEvent) => {
          const box = el.getBoundingClientRect();
          clem.gaze.x = Math.max(-1, Math.min(1, (e.clientX - box.left - box.width / 2) / 500));
          clem.gaze.y = Math.max(-1, Math.min(1, (e.clientY - box.top - box.height / 2) / 400));
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        const seen = new IntersectionObserver(([entry]) => clem.setVisible(entry.isIntersecting));
        seen.observe(el);
        clem.start();
        setLive(true);
        stop = () => {
          fit.disconnect();
          seen.disconnect();
          window.removeEventListener('pointermove', onMove);
          clem.dispose();
          scene.current = null;
        };
      })
      .catch(() => {
        /* No WebGL: the still stays. */
      });
    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  useEffect(() => {
    if (!scene.current) return;
    scene.current.mood = mood;
    if (mood === 'happy') scene.current.jump();
  }, [mood]);

  return (
    <div className={`relative ${className}`} role={label ? 'img' : undefined} aria-label={label}>
      {!live && <div className="absolute inset-0 grid place-items-center"><Clem mood={mood} className="w-1/2" /></div>}
      <canvas ref={canvas} aria-hidden="true" className={`h-full w-full transition-opacity duration-700 ${live ? '' : 'opacity-0'}`} />
    </div>
  );
};

export default Clem3D;
