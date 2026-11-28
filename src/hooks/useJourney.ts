import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { rig, resetRig, useExperience } from './useExperience';

/**
 * The entrance choreography, built as one GSAP timeline:
 * approach → pause at the steps → doors unlatch and swing → walk through → warm fade.
 */
export function useJourney() {
  const setPhase = useExperience((s) => s.setPhase);
  const tl = useRef<gsap.core.Timeline | null>(null);

  const build = useCallback(() => {
    tl.current?.kill();
    resetRig();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = gsap.timeline({ paused: true, onComplete: () => setPhase('arrived') });

    // 1. approach
    t.to(rig, { walk: 1, duration: 1.6, ease: 'sine.inOut' }, 0)
      .to(rig, { a: 1, duration: 12, ease: 'power1.inOut' }, 0)
      .to(rig, { fov: 36, duration: 12, ease: 'sine.inOut' }, 0)
      .to(rig, { walk: 0, duration: 1.8, ease: 'sine.out' }, 10.2);

    // 2. doors: a small unlatch, a breath, then the heavy swing (right leaf trails slightly)
    const D = 12.6;
    t.to(rig, { doorL: 0.035, doorR: 0.03, duration: 0.5, ease: 'power2.out' }, D)
      .to(rig, { doorL: 1, duration: 3.8, ease: 'power2.inOut' }, D + 0.85)
      .to(rig, { doorR: 1, duration: 3.8, ease: 'power2.inOut' }, D + 1.05);

    // 3. through the doorway
    const E = D + 2.6;
    t.to(rig, { walk: 1, duration: 1.4, ease: 'sine.inOut' }, E)
      .to(rig, { b: 1, duration: 9, ease: 'power1.inOut' }, E)
      .to(rig, { fov: 48, duration: 6, ease: 'sine.inOut' }, E + 1)
      .to(rig, { walk: 0, duration: 1.6, ease: 'sine.out' }, E + 7.4)
      .to(rig, { fade: 1, duration: 2.2, ease: 'sine.in' }, E + 6.8);

    if (reduce) t.timeScale(2);
    tl.current = t;
    return t;
  }, [setPhase]);

  const start = useCallback(() => {
    setPhase('journey');
    build().play();
  }, [build, setPhase]);

  const skip = useCallback(() => tl.current?.timeScale(6), []);

  const replay = useCallback(() => {
    tl.current?.kill();
    resetRig();
    setPhase('intro');
  }, [setPhase]);

  useEffect(() => () => void tl.current?.kill(), []);
  return { start, skip, replay };
}
