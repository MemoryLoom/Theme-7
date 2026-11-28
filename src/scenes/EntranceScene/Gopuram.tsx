import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getMaterials } from '../../lib/materials';
import { HipRoof, Gable, Finial } from './Roof';
import { Nilavilakku } from './Lamps';
import { Swag, Pendant } from './Garlands';
import { Doors } from '../../components/DoorAnimation/Doors';

type V3 = [number, number, number];
const box = (w: number, h: number, d: number) => <boxGeometry args={[w, h, d]} />;

/** Carved granite pillar with gilded relief, brass bands and bracket capital. */
export function CarvedPillar({ position, height = 3.7 }: { position: V3; height?: number }) {
  const m = getMaterials();
  const shaftH = height - 0.9;
  return (
    <group position={position}>
      <mesh material={m.stoneBase} position={[0, 0.2, 0]} castShadow receiveShadow>{box(0.72, 0.4, 0.72)}</mesh>
      <mesh material={m.gold} position={[0, 0.43, 0]}>{box(0.6, 0.06, 0.6)}</mesh>
      <mesh material={m.pillar} position={[0, 0.46 + shaftH / 2, 0]} rotation={[0, Math.PI / 8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.25, 0.27, shaftH, 8, 1]} />
      </mesh>
      {[0.25, 0.5, 0.75].map((f) => (
        <mesh key={f} material={m.gold} position={[0, 0.46 + shaftH * f, 0]} rotation={[0, Math.PI / 8, 0]}>
          <cylinderGeometry args={[0.285, 0.285, 0.07, 8]} />
        </mesh>
      ))}
      {/* capital: stepped blocks + bracket arms */}
      <mesh material={m.gold} position={[0, height - 0.4, 0]} castShadow>{box(0.6, 0.12, 0.6)}</mesh>
      <mesh material={m.stoneBase} position={[0, height - 0.27, 0]}>{box(0.5, 0.14, 0.5)}</mesh>
      <mesh material={m.teak} position={[0, height - 0.12, 0]} castShadow>{box(1.3, 0.16, 0.42)}</mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} material={m.gold} position={[s * 0.56, height - 0.23, 0]} rotation={[0, 0, s * 0.5]}>
          {box(0.24, 0.07, 0.3)}
        </mesh>
      ))}
    </group>
  );
}

/** Vertical timber louvres wrapping the upper storey (as on the Guruvayur gopurams). */
function Louvres({ w, d, h, y }: { w: number; d: number; h: number; y: number }) {
  const m = getMaterials();
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const out: { p: V3; r: number }[] = [];
    const gap = 0.17;
    for (let x = -w / 2 + gap / 2; x < w / 2; x += gap) {
      out.push({ p: [x, y, d / 2 + 0.03], r: 0 });
      out.push({ p: [x, y, -d / 2 - 0.03], r: 0 });
    }
    for (let z = -d / 2 + gap / 2; z < d / 2; z += gap) {
      out.push({ p: [w / 2 + 0.03, y, z], r: Math.PI / 2 });
      out.push({ p: [-w / 2 - 0.03, y, z], r: Math.PI / 2 });
    }
    return out;
  }, [w, d, y]);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.rotation.set(0, it.r, 0);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <>
      <mesh material={m.darkCore} position={[0, y, 0]}>{box(w, h, d)}</mesh>
      <instancedMesh ref={ref} args={[undefined, m.slat, items.length]} castShadow>
        <boxGeometry args={[0.075, h, 0.06]} />
      </instancedMesh>
      {/* top & bottom rails */}
      {[y + h / 2, y - h / 2].map((yy) => (
        <mesh key={yy} material={m.teak} position={[0, yy, 0]} castShadow>{box(w + 0.16, 0.1, d + 0.16)}</mesh>
      ))}
    </>
  );
}

/**
 * The entrance gopuram: granite plinth and steps, four carved pillars, mural wall,
 * teak double doors, two-tier hipped tile roof with louvred upper storey,
 * gilded mukhappu gables and brass finials.
 */
export function Gopuram() {
  const m = getMaterials();
  const pillarsX = [-5.6, -2.2, 2.2, 5.6];
  const P = 0.6; // plinth top
  return (
    <group>
      {/* plinth, moulding and steps */}
      <mesh material={m.granite} position={[0, P / 2, -0.2]} castShadow receiveShadow>{box(15.2, P, 5.6)}</mesh>
      <mesh material={m.stoneBase} position={[0, P - 0.04, 2.62]}>{box(15.3, 0.08, 0.12)}</mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} material={m.granite} position={[0, P - 0.1 - i * 0.2, 2.775 + i * 0.35]} castShadow receiveShadow>
          {box(5.2 + i * 0.4, 0.2, 0.35 + 0.0001)}
        </mesh>
      ))}
      {/* interior floor continues through the doorway */}
      <mesh material={m.granite} position={[0, P / 2, -16]} receiveShadow>{box(8, P, 28)}</mesh>

      {pillarsX.map((x) => <CarvedPillar key={x} position={[x, P, 2.0]} />)}

      {/* front beam, tie beams and ceiling */}
      <mesh material={m.teak} position={[0, 4.42, 2.0]} castShadow>{box(14.4, 0.26, 0.42)}</mesh>
      <mesh material={m.gold} position={[0, 4.28, 2.22]}>{box(14.4, 0.05, 0.03)}</mesh>
      {pillarsX.map((x) => (
        <mesh key={x} material={m.teak} position={[x, 4.38, 0.4]} castShadow>{box(0.3, 0.22, 3.3)}</mesh>
      ))}
      <mesh material={m.teak} position={[0, 4.56, 0.4]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14.6, 3.7]} />
      </mesh>

      {/* front wall with doorway */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={m.plaster} position={[s * 4.275, 2.58, -1.5]} castShadow receiveShadow>{box(5.45, 3.96, 0.5)}</mesh>
          <mesh material={m.stoneBase} position={[s * 4.275, P + 0.3, -1.22]}>{box(5.45, 0.6, 0.06)}</mesh>
          <mesh material={m.mural} position={[s * 3.95, 2.55, -1.24]}>
            <planeGeometry args={[2.9, 2.2]} />
          </mesh>
          <mesh material={m.mural} position={[s * 6.3, 2.55, -1.24]}>
            <planeGeometry args={[1.15, 2.2]} />
          </mesh>
          {/* door posts */}
          <mesh material={m.teak} position={[s * 1.425, 2.3, -1.45]} castShadow>{box(0.25, 3.4, 0.62)}</mesh>
          <mesh material={m.brass} position={[s * 1.31, 2.3, -1.13]}>{box(0.03, 3.4, 0.02)}</mesh>
          {/* tall nilavilakku flanking the doors */}
          <Nilavilakku position={[s * 1.95, P, -0.85]} scale={1.15} light={s === 1} />
        </group>
      ))}
      <mesh material={m.plaster} position={[0, 4.28, -1.5]} castShadow>{box(3.1, 0.56, 0.5)}</mesh>
      {/* carved lintel */}
      <mesh material={m.teak} position={[0, 4.1, -1.17]} castShadow>{box(3.2, 0.22, 0.12)}</mesh>
      <mesh material={m.gold} position={[0, 4.1, -1.1]}>{box(2.6, 0.08, 0.02)}</mesh>
      <mesh material={m.teak} position={[0, P + 0.07, -1.45]}>{box(2.6, 0.14, 0.5)}</mesh>
      <Doors z={-1.42} y={P + 0.14} />

      {/* lower roof + mukhappu */}
      <HipRoof w={16.6} d={6.6} h={2.0} position={[0, 4.62, -0.3]} />
      <Gable width={3.4} rise={1.75} depth={3.0} position={[0, 4.9, 3.1]} />

      {/* upper storey: painted frieze + louvres */}
      <mesh material={m.frieze} position={[0, 6.05, 1.43]}>
        <planeGeometry args={[9.2, 0.42]} />
      </mesh>
      <mesh material={m.darkCore} position={[0, 5.8, -0.3]}>{box(9, 1.0, 3.4)}</mesh>
      <group position={[0, 0, -0.3]}>
        <Louvres w={9} d={3.4} h={1.45} y={6.98} />
      </group>
      <HipRoof w={11.4} d={5.6} h={2.1} position={[0, 7.7, -0.3]} />
      <Gable width={2.2} rise={1.15} depth={2.0} position={[0, 7.85, 2.6]} />
      {[-2.4, 0, 2.4].map((x) => <Finial key={x} position={[x, 9.8, -0.3]} scale={x === 0 ? 1.15 : 0.95} />)}

      {/* jasmine & marigold swags along the front beam */}
      {[[-7.1, -5.6], [-5.6, -2.2], [-2.2, 2.2], [2.2, 5.6], [5.6, 7.1]].map(([a, b], i) => (
        <Swag key={i} from={[a, 4.28, 2.25]} to={[b, 4.28, 2.25]} sag={Math.abs(b - a) > 4 ? 0.5 : 0.35} phase={i} />
      ))}
      {pillarsX.map((x, i) => <Pendant key={x} top={[x, 4.27, 2.27]} length={1.25} phase={i * 1.7} />)}
      {[-3.9, 3.9].map((x, i) => <Pendant key={x} top={[x, 4.27, 2.27]} length={0.7} phase={i + 3} />)}
      {/* door garland */}
      <Swag from={[-1.45, 3.98, -1.08]} to={[1.45, 3.98, -1.08]} sag={0.32} phase={2.2} />
      {[-1.3, 1.3].map((x, i) => <Pendant key={x} top={[x, 3.96, -1.06]} length={2.2} phase={i * 2} />)}
    </group>
  );
}
