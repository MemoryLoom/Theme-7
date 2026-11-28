import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getMaterials } from '../../lib/materials';
import { rig } from '../../hooks/useExperience';

const LEAF_W = 1.3;
const LEAF_H = 3.25;
const LEAF_T = 0.11;
const MAX_ANGLE = 1.68; // ~96°, swinging inward
const stud = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2);

/** One teak leaf with brass studs, bands, boss plate and ring pull. `side` = -1 left, +1 right. */
function Leaf({ side }: { side: -1 | 1 }) {
  const m = getMaterials();
  const studs = useRef<THREE.InstancedMesh>(null);
  const cols = 4, rows = 11;
  const meet = -side * LEAF_W; // x of the meeting edge inside the pivot group
  const cx = meet / 2; // leaf centre x
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        o.position.set(cx + (c - (cols - 1) / 2) * 0.27, 0.28 + r * 0.27, LEAF_T / 2);
        o.scale.setScalar(0.032);
        o.updateMatrix();
        studs.current!.setMatrixAt(i++, o.matrix);
      }
    studs.current!.instanceMatrix.needsUpdate = true;
  }, [cx]);
  return (
    <group>
      <mesh material={m.teakDoor} position={[cx, LEAF_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[LEAF_W - 0.01, LEAF_H, LEAF_T]} />
      </mesh>
      {/* raised panels */}
      {[0.95, 2.35].map((y) => (
        <mesh key={y} material={m.teak} position={[cx, y, LEAF_T / 2 + 0.008]}>
          <boxGeometry args={[LEAF_W - 0.22, 1.05, 0.016]} />
        </mesh>
      ))}
      {/* brass bands */}
      {[0.18, 1.62, 3.07].map((y) => (
        <mesh key={y} material={m.brass} position={[cx, y, LEAF_T / 2 + 0.012]}>
          <boxGeometry args={[LEAF_W - 0.04, 0.07, 0.014]} />
        </mesh>
      ))}
      {/* meeting-edge brass strip */}
      <mesh material={m.brass} position={[meet + side * 0.02, LEAF_H / 2, LEAF_T / 2 + 0.01]}>
        <boxGeometry args={[0.04, LEAF_H, 0.016]} />
      </mesh>
      <instancedMesh ref={studs} args={[stud, m.brass, rows * cols]} castShadow />
      {/* boss plate + ring pull */}
      <mesh material={m.brass} position={[meet + side * 0.2, 1.62, LEAF_T / 2 + 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.02, 24]} />
      </mesh>
      <mesh material={m.brass} position={[meet + side * 0.2, 1.5, LEAF_T / 2 + 0.05]}>
        <torusGeometry args={[0.09, 0.013, 10, 28]} />
      </mesh>
    </group>
  );
}

/**
 * Hinged double doors. Rotation is driven by `rig.doorL / rig.doorR` (set by the GSAP timeline)
 * and passed through a critically-damped spring, so the heavy leaves carry momentum and settle.
 */
export function Doors({ z = -1.4, y = 0.75 }: { z?: number; y?: number }) {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const state = useMemo(() => ({ l: 0, r: 0, vl: 0, vr: 0 }), []);
  useFrame((_, dt) => {
    const step = Math.min(dt, 1 / 30);
    const k = 38, c = 2 * Math.sqrt(k) * 0.92; // slightly under-damped: a tiny settle at the end
    const tl = rig.doorL * MAX_ANGLE, tr = rig.doorR * MAX_ANGLE;
    state.vl += (k * (tl - state.l) - c * state.vl) * step;
    state.vr += (k * (tr - state.r) - c * state.vr) * step;
    state.l += state.vl * step;
    state.r += state.vr * step;
    if (left.current) left.current.rotation.y = state.l;
    if (right.current) right.current.rotation.y = -state.r;
  });
  return (
    <group position={[0, y, z]}>
      <group ref={left} position={[-LEAF_W, 0, 0]}>
        <Leaf side={-1} />
      </group>
      <group ref={right} position={[LEAF_W, 0, 0]}>
        <Leaf side={1} />
      </group>
    </group>
  );
}
