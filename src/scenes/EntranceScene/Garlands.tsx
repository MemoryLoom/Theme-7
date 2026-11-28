import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getMaterials } from '../../lib/materials';
import { useExperience } from '../../hooks/useExperience';

type V3 = [number, number, number];
const bud = new THREE.IcosahedronGeometry(1, 0);
const bloom = new THREE.IcosahedronGeometry(1, 1);

interface Bead { p: THREE.Vector3; kind: 'jasmine' | 'marigold' | 'rose' }

/** Sample a strand: dense jasmine buds wound round a curve, with marigold / rose accents. */
function strand(curve: THREE.Curve<THREE.Vector3>, density: number, accentEvery = 0.32): Bead[] {
  const len = curve.getLength();
  const step = 0.03 / density;
  const out: Bead[] = [];
  const tan = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3();
  let nextAccent = accentEvery * 0.5, k = 0;
  for (let d = 0; d < len; d += step, k++) {
    const t = d / len;
    const c = curve.getPointAt(t);
    curve.getTangentAt(t, tan);
    side.set(0, 1, 0).cross(tan).normalize();
    if (side.lengthSq() < 0.01) side.set(1, 0, 0);
    up.copy(tan).cross(side).normalize();
    if (d >= nextAccent) {
      nextAccent += accentEvery;
      out.push({ p: c.clone(), kind: k % 5 === 0 ? 'rose' : 'marigold' });
      continue;
    }
    for (let j = 0; j < 3; j++) {
      const a = (j / 3) * Math.PI * 2 + k * 0.9;
      out.push({
        p: c.clone().addScaledVector(side, Math.cos(a) * 0.022).addScaledVector(up, Math.sin(a) * 0.022),
        kind: 'jasmine',
      });
    }
  }
  return out;
}

function Beads({ beads }: { beads: Bead[] }) {
  const m = getMaterials();
  const refs = { jasmine: useRef<THREE.InstancedMesh>(null), marigold: useRef<THREE.InstancedMesh>(null), rose: useRef<THREE.InstancedMesh>(null) };
  const groups = useMemo(() => ({
    jasmine: beads.filter((b) => b.kind === 'jasmine'),
    marigold: beads.filter((b) => b.kind === 'marigold'),
    rose: beads.filter((b) => b.kind === 'rose'),
  }), [beads]);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    (Object.keys(groups) as (keyof typeof groups)[]).forEach((key) => {
      const mesh = refs[key].current;
      if (!mesh) return;
      groups[key].forEach((b, i) => {
        o.position.copy(b.p);
        o.rotation.set(i * 1.3, i * 0.7, i * 2.1);
        const s = key === 'jasmine' ? 0.016 + ((i * 13) % 7) * 0.0012 : key === 'marigold' ? 0.048 : 0.04;
        o.scale.set(s, key === 'jasmine' ? s * 1.35 : s * 0.8, s);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  });
  return (
    <>
      {groups.jasmine.length > 0 && <instancedMesh ref={refs.jasmine} args={[bud, m.jasmine, groups.jasmine.length]} castShadow />}
      {groups.marigold.length > 0 && <instancedMesh ref={refs.marigold} args={[bloom, m.marigold, groups.marigold.length]} castShadow />}
      {groups.rose.length > 0 && <instancedMesh ref={refs.rose} args={[bloom, m.rose, groups.rose.length]} />}
    </>
  );
}

/** Swag garland between two points, swaying gently about its anchor line. */
export function Swag({ from, to, sag = 0.5, phase = 0 }: { from: V3; to: V3; sag?: number; phase?: number }) {
  const density = useExperience((s) => (s.tier === 'high' ? 1 : 0.65));
  const g = useRef<THREE.Group>(null);
  const { beads, origin } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const origin = a.clone().add(b).multiplyScalar(0.5);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pts.push(a.clone().lerp(b, t).sub(origin).add(new THREE.Vector3(0, -sag * 4 * t * (1 - t), 0.04 * Math.sin(Math.PI * t))));
    }
    return { beads: strand(new THREE.CatmullRomCurve3(pts), density), origin };
  }, [from, to, sag, density]);
  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.x = Math.sin(clock.elapsedTime * 0.9 + phase) * 0.035;
  });
  return (
    <group ref={g} position={origin}>
      <Beads beads={beads} />
    </group>
  );
}

/** Vertical hanging strand ending in a marigold tassel. */
export function Pendant({ top, length = 1.2, phase = 0 }: { top: V3; length?: number; phase?: number }) {
  const density = useExperience((s) => (s.tier === 'high' ? 1 : 0.65));
  const g = useRef<THREE.Group>(null);
  const beads = useMemo(() => {
    const curve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -length, 0));
    const b = strand(curve, density, 0.28);
    for (let i = 0; i < 4; i++) b.push({ p: new THREE.Vector3((i % 2) * 0.05 - 0.025, -length - 0.05 - i * 0.04, 0), kind: 'marigold' });
    return b;
  }, [length, density]);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = clock.elapsedTime;
    g.current.rotation.z = Math.sin(t * 1.1 + phase) * 0.03;
    g.current.rotation.x = Math.sin(t * 0.8 + phase * 1.7) * 0.025;
  });
  return (
    <group ref={g} position={top}>
      <Beads beads={beads} />
    </group>
  );
}
