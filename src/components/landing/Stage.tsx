import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClemMood, ClemScene, Pose } from '../brand/clemScene';
import { StageContext, type StageApi } from './stageContext';

interface Mark {
  start: number;
  end: number;
  pose: number[];
  mood: ClemMood;
  pearls: number;
}

const KEYS: (keyof Pose)[] = ['x', 'y', 'scale', 'turn', 'tilt'];

/** Clem lives on one fixed canvas and travels between the sections as you scroll. */
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ClemScene | null>(null);
  const override = useRef<ClemMood | null>(null);
  const place = useRef(() => {});
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = canvas.current!;
    let cancelled = false;
    let stop = () => {};

    import('../brand/clemScene')
      .then(({ ClemScene }) => {
        if (cancelled) return;
        let marks: Mark[] = [];
        const clem = new ClemScene(el, { pearls: 26, pose: { y: -0.9, scale: 0.6 } });
        scene.current = clem;

        const measure = () => {
          const vh = window.innerHeight;
          const narrow = window.innerWidth < 1024;
          clem.resize(window.innerWidth, vh);
          marks = [...document.querySelectorAll<HTMLElement>('[data-pose]')].map((node) => {
            const top = node.getBoundingClientRect().top + window.scrollY;
            const height = node.offsetHeight;
            // Tall sections are pinned: hold the pose for as long as they are.
            const middle = top + height / 2 - vh / 2;
            const pinned = height > vh * 1.6;
            return {
              start: Math.max(0, pinned ? top : middle),
              end: Math.max(0, pinned ? top + height - vh : middle),
              pose: (narrow ? node.dataset.poseNarrow! : node.dataset.pose!).split(',').map(Number),
              mood: node.dataset.mood as ClemMood,
              pearls: 'pearls' in node.dataset ? 1 : 0,
            };
          });
          place.current();
        };

        place.current = () => {
          const y = window.scrollY;
          const next = marks.findIndex((mark) => y < mark.start);
          const from = marks[next === -1 ? marks.length - 1 : Math.max(0, next - 1)];
          const to = next === -1 ? from : marks[next];
          if (!from) return;
          const raw = to.start > from.end ? Math.min(1, Math.max(0, (y - from.end) / (to.start - from.end))) : 0;
          const k = raw * raw * (3 - 2 * raw);
          KEYS.forEach((key, i) => (clem.target[key] = from.pose[i] + (to.pose[i] - from.pose[i]) * k));
          // Pearls bow out early, so they never drift behind text.
          clem.pearlsOut = from.pearls && to.pearls ? 1 : Math.max(0, from.pearls * (1 - raw * 2.5), to.pearls * (raw * 2.5 - 1.5));
          clem.mood = override.current ?? (raw > 0.5 ? to : from).mood;
        };

        const onScroll = () => place.current();
        const onMove = (e: PointerEvent) => {
          clem.gaze.x = (e.clientX / window.innerWidth) * 2 - 1;
          clem.gaze.y = (e.clientY / window.innerHeight) * 2 - 1;
        };
        measure();
        const layout = new ResizeObserver(measure);
        layout.observe(document.body);
        window.addEventListener('resize', measure);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('pointermove', onMove, { passive: true });
        clem.start();
        setLive(true);
        stop = () => {
          layout.disconnect();
          window.removeEventListener('resize', measure);
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('pointermove', onMove);
          clem.dispose();
          scene.current = null;
        };
      })
      .catch(() => {
        /* No WebGL: sections keep their stills. */
      });

    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  const setMood = useCallback((mood: ClemMood | null) => {
    override.current = mood;
    place.current();
  }, []);
  const api = useMemo<StageApi>(() => ({ live, setMood, scene: () => scene.current }), [live, setMood]);

  return (
    <StageContext.Provider value={api}>
      <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none fixed inset-0 z-10 h-full w-full transition-opacity duration-1000 ${live ? '' : 'opacity-0'}`} />
      {children}
    </StageContext.Provider>
  );
};

export default Stage;
