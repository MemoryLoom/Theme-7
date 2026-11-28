import { useMemo } from 'react';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useExperience } from '../../hooks/useExperience';
import { Gopuram } from './Gopuram';
import { Deepasthambham } from './Lamps';
import { Ground, Sky, Palms, Colonnades, InnerHall, SKY } from './Surroundings';

export const SUN_POS = new THREE.Vector3(16, 9, 13);

/** Scene 1 — the temple-inspired entrance at golden hour. */
export default function EntranceScene() {
  const tier = useExperience((s) => s.tier);
  const sunDir = useMemo(() => SUN_POS.clone().normalize(), []);
  const shadow = tier === 'high' ? 2048 : 1024;
  return (
    <>
      <fogExp2 attach="fog" args={[SKY.horizon.getHex(), 0.011]} />
      <Sky sunDir={sunDir} />

      <hemisphereLight args={['#a9bcd6', '#4a2e1c', 0.45]} />
      <directionalLight
        position={SUN_POS}
        intensity={4.6}
        color="#ffc285"
        castShadow
        shadow-mapSize={[shadow, shadow]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={60}
      />

      {/* Image-based light for the brass: warm sun card, cool sky, dark ground. Built locally, no HDRI download. */}
      <Environment resolution={256} frames={1} background={false}>
        <color attach="background" args={['#2a1c14']} />
        <Lightformer form="rect" intensity={3} color="#ffc98f" position={[10, 6, 10]} scale={[10, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#8fa9cf" position={[0, 12, 0]} scale={[30, 30, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.8} color="#e8a870" position={[-12, 3, -6]} scale={[12, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2.5} color="#ffb060" position={[0, 2, -10]} scale={4} target={[0, 0, 0]} />
      </Environment>

      <Ground />
      <Gopuram />
      <InnerHall />
      <Deepasthambham position={[0, 0, 10]} tiers={tier === 'high' ? 15 : 11} />
      <Colonnades />
      <Palms />

      <Sparkles count={tier === 'high' ? 90 : 40} scale={[12, 4, 10]} position={[0, 2.4, 5]} size={2.2} speed={0.18} opacity={0.55} color="#ffd59a" noise={0.6} />
    </>
  );
}
