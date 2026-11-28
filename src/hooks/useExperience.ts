import { create } from 'zustand';

export type Phase = 'loading' | 'intro' | 'journey' | 'arrived';

function detectTier(): 'high' | 'low' {
  if (typeof window === 'undefined') return 'high';
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const small = Math.min(window.screen.width, window.screen.height) < 768;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return coarse || small || (mem !== undefined && mem <= 4) ? 'low' : 'high';
}

interface State {
  phase: Phase;
  tier: 'high' | 'low';
  dpr: number;
  setPhase: (p: Phase) => void;
  setDpr: (d: number) => void;
}

export const useExperience = create<State>((set) => {
  const tier = detectTier();
  return {
    phase: 'loading',
    tier,
    dpr: tier === 'high' ? Math.min(window.devicePixelRatio, 1.75) : Math.min(window.devicePixelRatio, 1.25),
    setPhase: (phase) => set({ phase }),
    setDpr: (dpr) => set({ dpr }),
  };
});

/**
 * Mutable animation state written by GSAP and read every frame inside useFrame.
 * Kept outside React so the cinematic timeline never triggers re-renders.
 */
export const rig = {
  a: 0, // progress along the approach path (0..1)
  b: 0, // progress through the doors into the hall (0..1)
  walk: 0, // 0 = standing, 1 = walking (drives head-bob)
  fov: 40,
  doorL: 0, // 0 = shut, 1 = fully open
  doorR: 0,
  fade: 0, // warm fade-to-light at the end of the entrance
  yaw: 0,
  pitch: 0,
};

export const resetRig = () => {
  Object.assign(rig, { a: 0, b: 0, walk: 0, fov: 40, doorL: 0, doorR: 0, fade: 0, yaw: 0, pitch: 0 });
};
