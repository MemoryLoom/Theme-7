import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getMaterials } from '../../lib/materials';
import { useExperience, rig } from '../../hooks/useExperience';
import { HipRoof } from './Roof';
import { Nilavilakku } from './Lamps';

export const SKY = {
  top: new THREE.Color('#56779f'),
  mid: new THREE.Color('#dba272'),
  horizon: new THREE.Color('#eab680'),
  sun: new THREE.Color('#ffcf94'),
};

/** Golden-hour sky dome. Horizon colour matches the scene fog so distance dissolves softly. */
export function Sky({ sunDir }: { sunDir: THREE.Vector3 }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: SKY.top }, mid: { value: SKY.mid }, horizon: { value: SKY.horizon },
          sunColor: { value: SKY.sun }, sunDir: { value: sunDir.clone().normalize() },
        },
        vertexShader: /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
        fragmentShader: /* glsl */ `
          uniform vec3 top, mid, horizon, sunColor, sunDir; varying vec3 vDir;
          void main(){
            float h = vDir.y;
            vec3 c = mix(horizon, mid, smoothstep(0.0, 0.16, h));
            c = mix(c, top, smoothstep(0.14, 0.7, h));
            if (h < 0.0) c = horizon;
            float s = max(dot(normalize(vDir), sunDir), 0.0);
            c += sunColor * (pow(s, 6.0) * 0.25 + pow(s, 300.0) * 2.0);
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    [sunDir],
  );
  return (
    <mesh material={mat} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[500, 32, 16]} />
    </mesh>
  );
}

/** Polished granite courtyard. Real-time reflections on capable devices, env-mapped gloss on phones. */
export function Ground() {
  const tier = useExperience((s) => s.tier);
  const m = getMaterials();
  const tex = useMemo(() => {
    const t = m.graniteTex.clone();
    t.repeat.set(60, 60);
    t.needsUpdate = true;
    const r = m.graniteRoughTex.clone();
    r.repeat.set(60, 60);
    r.needsUpdate = true;
    return { t, r };
  }, [m]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[240, 240]} />
      {tier === 'high' ? (
        <MeshReflectorMaterial
          map={tex.t}
          roughnessMap={tex.r}
          color="#a89c90"
          roughness={0.55}
          metalness={0.1}
          blur={[400, 120]}
          resolution={512}
          mixBlur={1}
          mixStrength={2.2}
          mixContrast={1}
          depthScale={0.6}
          minDepthThreshold={0.6}
          maxDepthThreshold={1.3}
          mirror={0}
        />
      ) : (
        <meshStandardMaterial map={tex.t} color="#a89c90" roughness={0.28} metalness={0.1} />
      )}
    </mesh>
  );
}

/** Coconut palms — all trunks merged into one mesh and all fronds into another (two draw calls). */
export function Palms() {
  const m = getMaterials();
  const tier = useExperience((s) => s.tier);
  const { trunks, fronds } = useMemo(() => {
    const r = (() => { let s = 99; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    const spots: [number, number][] = [];
    const count = tier === 'high' ? 26 : 16;
    while (spots.length < count) {
      const a = r() * Math.PI * 2, d = 22 + r() * 45;
      const x = Math.cos(a) * d, z = Math.sin(a) * d - 6;
      if (z > 14 && Math.abs(x) < 20) continue; // keep the view behind the camera clean
      spots.push([x, z]);
    }
    const tg: THREE.BufferGeometry[] = [], fg: THREE.BufferGeometry[] = [];
    for (const [x, z] of spots) {
      const H = 11 + r() * 7, lx = (r() - 0.5) * 2.2, lz = (r() - 0.5) * 2.2;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0, 0), new THREE.Vector3(lx * 0.2, H * 0.5, lz * 0.2), new THREE.Vector3(lx, H, lz),
      );
      tg.push(new THREE.TubeGeometry(curve, 10, 0.17, 6).translate(x, 0, z));
      const n = 12;
      for (let i = 0; i < n; i++) {
        const L = 3.6 + r() * 1.4;
        const g = new THREE.PlaneGeometry(1.0, L, 2, 8).translate(0, L / 2, 0);
        const p = g.attributes.position as THREE.BufferAttribute;
        const droop = 0.6 + r() * 0.5;
        for (let k = 0; k < p.count; k++) {
          const px = p.getX(k), s = p.getY(k) / L;
          p.setXYZ(k, px, s * L * 0.42 - s * s * L * droop + Math.abs(px) * 0.35, s * L * 0.9);
        }
        g.rotateY((i / n) * Math.PI * 2 + r() * 0.4);
        g.translate(x + lx, H, z + lz);
        g.computeVertexNormals();
        fg.push(g);
      }
    }
    return { trunks: mergeGeometries(tg), fronds: mergeGeometries(fg) };
  }, [tier]);
  return (
    <>
      <mesh geometry={trunks} material={m.trunk} castShadow />
      <mesh geometry={fronds} material={m.frond} castShadow />
    </>
  );
}

/** Long tiled colonnades flanking the forecourt (temple-compound buildings). */
function Colonnade({ side }: { side: -1 | 1 }) {
  const m = getMaterials();
  const ref = useRef<THREE.InstancedMesh>(null);
  const posts = useMemo(() => Array.from({ length: 9 }, (_, i) => -4 + i * 2.6), []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    posts.forEach((z, i) => {
      o.position.set(-side * 2.0, 1.95, z);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [posts, side]);
  return (
    <group position={[side * 14, 0, 6]}>
      <mesh material={m.granite} position={[0, 0.25, 6.4]} receiveShadow castShadow>
        <boxGeometry args={[5.2, 0.5, 23]} />
      </mesh>
      <mesh material={m.ivory} position={[side * 1.6, 1.95, 6.4]} receiveShadow castShadow>
        <boxGeometry args={[0.4, 2.9, 23]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, m.teak, posts.length]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 2.9, 10]} />
      </instancedMesh>
      <mesh material={m.teak} position={[-side * 2.0, 3.45, 6.4]} castShadow>
        <boxGeometry args={[0.3, 0.2, 23]} />
      </mesh>
      <HipRoof w={24.5} d={5.8} h={1.8} position={[0, 3.5, 6.4]} rotation={[0, Math.PI / 2, 0]} />
    </group>
  );
}

export function Colonnades() {
  return (
    <>
      <Colonnade side={-1} />
      <Colonnade side={1} />
    </>
  );
}

/** The hall behind the doors: lamp-lined path leading to a warm glow (the mandapam arrives in Phase 4). */
export function InnerHall() {
  const m = getMaterials();
  const tier = useExperience((s) => s.tier);
  const lights = [useRef<THREE.PointLight>(null), useRef<THREE.PointLight>(null), useRef<THREE.PointLight>(null)];
  const lampZ = useMemo(() => Array.from({ length: tier === 'high' ? 8 : 5 }, (_, i) => -4 - i * (tier === 'high' ? 2.9 : 4.6)), [tier]);
  useFrame(({ clock }) => {
    const open = Math.max(rig.doorL, rig.doorR);
    lights.forEach((l, i) => {
      if (l.current) l.current.intensity = (4 + open * 26) * (0.94 + Math.sin(clock.elapsedTime * 6 + i) * 0.06);
    });
  });
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={m.plaster} position={[s * 4.15, 3.1, -15.5]} receiveShadow castShadow>
            <boxGeometry args={[0.3, 5, 27]} />
          </mesh>
          {Array.from({ length: 7 }, (_, i) => (
            <mesh key={i} material={m.teakDoor} position={[s * 3.1, 3.05, -4.5 - i * 3.6]} castShadow>
              <cylinderGeometry args={[0.16, 0.18, 4.9, 12]} />
            </mesh>
          ))}
          {lampZ.map((z) => <Nilavilakku key={z} position={[s * 1.7, 0.6, z]} scale={0.7} />)}
        </group>
      ))}
      <mesh material={m.teak} position={[0, 5.7, -15.5]} castShadow receiveShadow>
        <boxGeometry args={[8.6, 0.2, 27]} />
      </mesh>
      <mesh material={m.plaster} position={[0, 3.1, -29]}>
        <boxGeometry args={[8.6, 5, 0.3]} />
      </mesh>
      <mesh material={m.glow} position={[0, 2.6, -28.7]}>
        <planeGeometry args={[9, 6]} />
      </mesh>
      <pointLight ref={lights[0]} position={[0, 3.8, -5]} color="#ffb060" distance={12} decay={2} />
      <pointLight ref={lights[1]} position={[0, 3.8, -14]} color="#ffb060" distance={12} decay={2} />
      <pointLight ref={lights[2]} position={[0, 3.2, -25]} color="#ffc070" distance={14} decay={2} />
    </group>
  );
}
