import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getMaterials } from '../../lib/materials';
import { Finial } from './Roof';

type V3 = [number, number, number];
const flameGeo = new THREE.SphereGeometry(1, 8, 6).translate(0, 0.6, 0);

/** Instanced teardrop flames — HDR colour so bloom picks them up. */
export function Flames({ points, size = 1 }: { points: V3[]; size?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const m = getMaterials();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    points.forEach((p, i) => {
      o.position.set(...p);
      const s = size * (0.9 + ((i * 37) % 10) / 50);
      o.scale.set(0.018 * s, 0.05 * s, 0.018 * s);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [points, size]);
  return <instancedMesh ref={ref} args={[flameGeo, m.flame, points.length]} frustumCulled={false} />;
}

/** Global flame flicker shared by every lamp. */
export function useFlicker(lights: React.RefObject<THREE.PointLight>[], base: number[]) {
  const m = getMaterials();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const f = 0.88 + Math.sin(t * 11) * 0.05 + Math.sin(t * 23.7) * 0.04 + Math.sin(t * 5.3) * 0.03;
    m.flame.color.setRGB(6 * f, 3.1 * f, 0.9 * f);
    lights.forEach((l, i) => {
      if (l.current) l.current.intensity = base[i] * (0.85 + (f - 0.88) * 2.2 + Math.sin(t * 7 + i) * 0.04);
    });
  });
}

/* ------------------------------ Nilavilakku ------------------------------ */
const NILA_PROFILE = [
  [0, 0], [0.27, 0], [0.29, 0.03], [0.22, 0.08], [0.09, 0.14], [0.06, 0.2], [0.1, 0.24], [0.05, 0.29],
  [0.042, 0.55], [0.07, 0.58], [0.042, 0.61], [0.042, 1.02], [0.075, 1.06], [0.21, 1.1], [0.24, 1.16],
  [0.225, 1.17], [0.06, 1.14], [0.04, 1.22], [0.075, 1.27], [0.03, 1.33],
].map(([x, y]) => new THREE.Vector2(x, y));
const nilaGeo = new THREE.LatheGeometry(NILA_PROFILE, 28);

export function Nilavilakku({ position, scale = 1, light = false }: { position: V3; scale?: number; light?: boolean }) {
  const m = getMaterials();
  const flames = useMemo<V3[]>(
    () => Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
      return [Math.cos(a) * 0.2, 1.17, Math.sin(a) * 0.2];
    }),
    [],
  );
  const l = useRef<THREE.PointLight>(null);
  useFlicker(light ? [l] : [], [6]);
  return (
    <group position={position} scale={scale}>
      <mesh geometry={nilaGeo} material={m.brass} castShadow />
      <Finial position={[0, 1.3, 0]} scale={0.32} />
      <Flames points={flames} size={1.1} />
      {light && <pointLight ref={l} position={[0, 1.35, 0]} color="#ffae5a" intensity={6} distance={7} decay={2} />}
    </group>
  );
}

/* ------------------------- Deepasthambham (lamp tower) ------------------------- */
export function Deepasthambham({ position, tiers = 14 }: { position: V3; tiers?: number }) {
  const m = getMaterials();
  const { column, saucers, flames } = useMemo(() => {
    const H = 6.2;
    const prof: [number, number][] = [[0, 0], [0.62, 0], [0.62, 0.1], [0.45, 0.2], [0.3, 0.5], [0.18, 0.75]];
    for (let y = 0.9; y < H; y += 0.42) prof.push([0.13, y - 0.04], [0.17, y], [0.13, y + 0.04]);
    prof.push([0.1, H], [0, H + 0.02]);
    const column = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 24);
    const saucers: { geo: THREE.LatheGeometry; y: number }[] = [];
    const flames: V3[] = [];
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1);
      const y = 1.25 + t * (H - 1.6);
      const r = 0.92 - t * 0.62;
      const pts = [[0.12, -0.02], [r * 0.45, 0.0], [r * 0.9, 0.05], [r, 0.1], [r * 0.97, 0.12], [r * 0.85, 0.07], [0.12, 0.05]];
      saucers.push({ geo: new THREE.LatheGeometry(pts.map(([x, yy]) => new THREE.Vector2(x, yy)), 32), y });
      const n = Math.round(r * 26);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + i * 0.3;
        flames.push([Math.cos(a) * r * 0.92, y + 0.1, Math.sin(a) * r * 0.92]);
      }
    }
    return { column, saucers, flames };
  }, [tiers]);
  const l1 = useRef<THREE.PointLight>(null);
  const l2 = useRef<THREE.PointLight>(null);
  useFlicker([l1, l2], [22, 14]);
  return (
    <group position={position}>
      {/* granite pedestal */}
      <mesh material={m.stoneBase} position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.3, 2.1]} />
      </mesh>
      <mesh material={m.stoneBase} position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.24, 1.6]} />
      </mesh>
      <group position={[0, 0.54, 0]}>
        <mesh geometry={column} material={m.brass} castShadow />
        {saucers.map((s, i) => (
          <mesh key={i} geometry={s.geo} material={m.brass} position={[0, s.y, 0]} castShadow />
        ))}
        <Flames points={flames} size={1.25} />
        <Finial position={[0, 6.2, 0]} scale={0.7} />
        <pointLight ref={l1} position={[0, 1.8, 0]} color="#ffa552" intensity={22} distance={14} decay={2} />
        <pointLight ref={l2} position={[0, 4.4, 0]} color="#ffb366" intensity={14} distance={10} decay={2} />
      </group>
    </group>
  );
}
