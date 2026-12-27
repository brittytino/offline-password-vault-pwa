import { createContext, useContext } from 'react';
import type { ClemMood, ClemScene } from '../brand/clemScene';

/**
 * Sections place Clem by putting `data-pose` on themselves; the stage reads
 * those while scrolling. This context is for everything that isn't scrolling.
 */
export interface StageApi {
  /** False until 3D runs. Sections then show stills in Clem's place. */
  live: boolean;
  /** Take over Clem's mood from the section below them. Null gives it back. */
  setMood: (mood: ClemMood | null) => void;
  scene: () => ClemScene | null;
}

export const StageContext = createContext<StageApi>({ live: false, setMood: () => {}, scene: () => null });
export const useStage = () => useContext(StageContext);

/** x, y, scale, turn, tilt: see `Pose` in clemScene.ts. */
export const pose = (wide: number[], narrow: number[], mood: ClemMood) => ({
  'data-pose': wide.join(),
  'data-pose-narrow': narrow.join(),
  'data-mood': mood,
});
