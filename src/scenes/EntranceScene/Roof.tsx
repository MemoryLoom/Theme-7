import { useMemo } from 'react';
import * as THREE from 'three';
import { getMaterials } from '../../lib/materials';

type V3 = [number, number, number];
const TILE_W = 0.3 * 8; // metres covered by one texture repeat across
const TILE_H = 0.32 * 10; // metres covered by one repeat up the slope

/** Hipped Kerala roof: four tiled slopes meeting at a ridge. UVs follow the slope so tiles stay true-scale. */
export function hipRoofGeometry(w: number, d: number, h: number) {
  const hw = w / 2, hd = d / 2, hr = Math.max(w - d, 0.001) / 2;
  const A: V3 = [-hw, 0, hd], B: V3 = [hw, 0, hd], C: V3 = [hw, 0, -hd], D: V3 = [-hw, 0, -hd];
  const R1: V3 = [-hr, h, 0], R2: V3 = [hr, h, 0];
  const faces: { e0: V3; e1: V3; tris: V3[][] }[] = [
    { e0: A, e1: B, tris: [[A, B, R2], [A, R2, R1]] },
    { e0: C, e1: D, tris: [[C, D, R1], [C, R1, R2]] },
    { e0: B, e1: C, tris: [[B, C, R2]] },
    { e0: D, e1: A, tris: [[D, A, R1]] },
  ];
  const pos: number[] = [], uv: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (const f of faces) {
    const e0 = new THREE.Vector3(...f.e0);
    const u = new THREE.Vector3(...f.e1).sub(e0).normalize();
    const n = u.clone().cross(up).normalize();
    for (const tri of f.tris)
      for (const p of tri) {
        const P = new THREE.Vector3(...p);
        const uu = P.clone().sub(e0).dot(u);
        const dh = e0.clone().sub(P).dot(n);
        const vv = Math.hypot(dh, P.y);
        pos.push(...p);
        uv.push(uu / TILE_W, vv / TILE_H);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return { geometry: g, corners: { A, B, C, D, R1, R2 } };
}

/** A thin cylinder spanning two points (ridge caps, hip caps). */
export function Span({ from, to, r = 0.06, mat }: { from: V3; to: V3; r?: number; mat: THREE.Material }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { position: a.add(b).multiplyScalar(0.5), quaternion: q, length: dir.length() };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion} material={mat} castShadow>
      <cylinderGeometry args={[r, r, length, 8]} />
    </mesh>
  );
}

/** Scalloped timber fringe hanging below an eave edge. */
function Valance({ a, b, drop = 0.26 }: { a: V3; b: V3; drop?: number }) {
  const m = getMaterials();
  const { pos, rotY, len } = useMemo(() => {
    const dx = b[0] - a[0], dz = b[2] - a[2];
    return {
      pos: [(a[0] + b[0]) / 2, a[1] - drop / 2, (a[2] + b[2]) / 2] as V3,
      rotY: -Math.atan2(dz, dx),
      len: Math.hypot(dx, dz),
    };
  }, [a, b, drop]);
  const tex = useMemo(() => {
    const t = m.valance.alphaMap!.clone();
    t.repeat.set(len / 0.55, 1);
    t.needsUpdate = true;
    return t;
  }, [len, m]);
  const mat = useMemo(() => {
    const mm = m.valance.clone();
    mm.alphaMap = tex;
    return mm;
  }, [tex, m]);
  return (
    <mesh position={pos} rotation={[0, rotY, 0]} material={mat} castShadow>
      <planeGeometry args={[len, drop]} />
    </mesh>
  );
}

interface HipRoofProps {
  w: number;
  d: number;
  h: number;
  position?: V3;
  rotation?: V3;
  valance?: boolean;
}

export function HipRoof({ w, d, h, position = [0, 0, 0], rotation = [0, 0, 0], valance = true }: HipRoofProps) {
  const m = getMaterials();
  const { geometry, corners } = useMemo(() => hipRoofGeometry(w, d, h), [w, d, h]);
  const { A, B, C, D, R1, R2 } = corners;
  const lift = (p: V3, y = 0.05): V3 => [p[0], p[1] + y, p[2]];
  const fascia = (p: V3, o = 0.0): V3 => [p[0], p[1] - o, p[2]];
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geometry} material={m.tiles} castShadow receiveShadow />
      <mesh geometry={geometry} material={m.soffit} receiveShadow />
      <Span from={lift(R1)} to={lift(R2)} r={0.09} mat={m.ridge} />
      {[A, B, C, D].map((c, i) => (
        <Span key={i} from={lift(c, 0.04)} to={lift(i === 0 || i === 3 ? R1 : R2)} r={0.07} mat={m.ridge} />
      ))}
      {/* fascia boards */}
      {[[A, B], [B, C], [C, D], [D, A]].map(([p, q], i) => (
        <Span key={`f${i}`} from={fascia(p)} to={fascia(q)} r={0.05} mat={m.teak} />
      ))}
      {valance && [[A, B], [B, C], [C, D], [D, A]].map(([p, q], i) => <Valance key={`v${i}`} a={p} b={q} />)}
    </group>
  );
}

/** Mukhappu — the gilded triangular gable that projects from a Kerala roof. */
export function Gable({ width, rise, depth, position }: { width: number; rise: number; depth: number; position: V3 }) {
  const m = getMaterials();
  const tri = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-width / 2, 0);
    s.lineTo(width / 2, 0);
    s.lineTo(0, rise);
    s.closePath();
    const g = new THREE.ShapeGeometry(s);
    const p = g.attributes.position as THREE.BufferAttribute;
    const uv: number[] = [];
    for (let i = 0; i < p.count; i++) uv.push((p.getX(i) + width / 2) / width, p.getY(i) / rise);
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    return g;
  }, [width, rise]);
  const ang = Math.atan2(rise, width / 2);
  const slope = Math.hypot(rise, width / 2) + 0.35;
  const tileMat = useMemo(() => {
    const mm = m.tiles.clone();
    const fix = (t: THREE.Texture | null) => {
      if (!t) return null;
      const c = t.clone();
      c.center.set(0.5, 0.5);
      c.rotation = Math.PI / 2;
      c.repeat.set(slope / TILE_H, depth / TILE_W);
      c.needsUpdate = true;
      return c;
    };
    mm.map = fix(m.tiles.map);
    mm.bumpMap = fix(m.tiles.bumpMap);
    return mm;
  }, [m, slope, depth]);
  return (
    <group position={position}>
      {/* two tiled planes */}
      {[-1, 1].map((s) => (
        <group key={s} position={[(s * width) / 4, rise / 2 + 0.05, -depth / 2 + 0.2]} rotation={[0, 0, -s * ang]}>
          <mesh material={tileMat} castShadow position={[0, 0.06, 0]}>
            <boxGeometry args={[slope, 0.06, depth]} />
          </mesh>
        </group>
      ))}
      <mesh geometry={tri} material={m.lattice} position={[0, 0, -0.05]} />
      {/* gilded barge boards */}
      {[-1, 1].map((s) => (
        <mesh key={`b${s}`} material={m.gold} position={[(s * width) / 4, rise / 2, 0.08]} rotation={[0, 0, -s * ang]} castShadow>
          <boxGeometry args={[slope - 0.2, 0.16, 0.08]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`c${s}`} material={m.gold} position={[(s * width) / 4, rise / 2 - 0.24, 0.02]} rotation={[0, 0, -s * ang]}>
          <boxGeometry args={[slope * 0.82, 0.05, 0.05]} />
        </mesh>
      ))}
      <mesh material={m.gold} position={[0, 0.02, 0.04]}>
        <boxGeometry args={[width + 0.2, 0.12, 0.1]} />
      </mesh>
      <Finial position={[0, rise + 0.1, 0.05]} scale={0.55} />
      {/* small brass pendant lamps under the gable eaves */}
      {[-1, 1].map((s) => (
        <mesh key={`p${s}`} material={m.brass} position={[(s * width) / 2.3, -0.12, 0.05]}>
          <sphereGeometry args={[0.07, 12, 8]} />
        </mesh>
      ))}
    </group>
  );
}

/** Brass kalasam finial (thazhikakudam). */
export function Finial({ position, scale = 1 }: { position: V3; scale?: number }) {
  const m = getMaterials();
  const geo = useMemo(() => {
    const pts = [
      [0, 0], [0.16, 0], [0.18, 0.05], [0.09, 0.1], [0.2, 0.22], [0.22, 0.32], [0.14, 0.42], [0.07, 0.46],
      [0.12, 0.5], [0.06, 0.55], [0.15, 0.64], [0.12, 0.72], [0.05, 0.76], [0.09, 0.8], [0.04, 0.86],
      [0.07, 0.92], [0.02, 1.05], [0, 1.12],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 24);
  }, []);
  return <mesh geometry={geo} material={m.brass} position={position} scale={scale} castShadow />;
}
