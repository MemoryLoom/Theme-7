import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import EntranceScene from '../../scenes/EntranceScene';
import { CameraRig } from '../CameraController/CameraRig';
import { useExperience } from '../../hooks/useExperience';

/** Flags the scene as ready after a few rendered frames (shaders compiled, textures uploaded). */
function ReadySignal() {
  const setPhase = useExperience((s) => s.setPhase);
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    if (frames.current === 4 && useExperience.getState().phase === 'loading') setPhase('intro');
  });
  return null;
}

export default function Experience() {
  const { tier, dpr, setDpr } = useExperience();
  useEffect(() => {
    // Free GPU memory when the page is closed or the experience unmounts.
    return () => THREE.Cache.clear();
  }, []);
  return (
    <Canvas
      className="!fixed inset-0"
      shadows={tier === 'high' ? 'soft' : true}
      dpr={dpr}
      flat
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 40, near: 0.1, far: 900, position: [3.8, 1.65, 24] }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(Math.max(0.75, dpr - 0.25))}
        onIncline={() => setDpr(Math.min(tier === 'high' ? 1.75 : 1.25, dpr + 0.25))}
        flipflops={3}
      />
      <Suspense fallback={null}>
        <EntranceScene />
        <CameraRig />
        <ReadySignal />
        <EffectComposer multisampling={tier === 'high' ? 4 : 0} enableNormalPass={false}>
          <Bloom mipmapBlur intensity={tier === 'high' ? 0.85 : 0.6} luminanceThreshold={1.05} luminanceSmoothing={0.25} radius={0.7} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.28} darkness={0.62} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
