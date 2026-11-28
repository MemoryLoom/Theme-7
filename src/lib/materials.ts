import * as THREE from 'three';
import * as T from './textures';

/** Shared PBR materials, created once and reused by every scene component. */
function build() {
  const tm = T.tileMap(), tb = T.tileBump();
  const teak = T.wood([24, 52, 17], 3);
  const teakV = T.wood([22, 50, 15], 5, true);
  const soffitTex = T.wood([22, 45, 13], 9);
  soffitTex.repeat.set(3, 3);
  const pm = T.pillarMap(), pb = T.pillarBump();
  const gm = T.graniteMap();
  gm.repeat.set(1.5, 1.5);

  const brass = new THREE.MeshStandardMaterial({ color: '#c99a42', metalness: 1, roughness: 0.24, side: THREE.DoubleSide });
  const gold = new THREE.MeshStandardMaterial({ color: '#d6a842', metalness: 1, roughness: 0.34 });

  return {
    tiles: new THREE.MeshStandardMaterial({ map: tm, bumpMap: tb, bumpScale: 2.5, roughness: 0.82, color: '#ffffff' }),
    ridge: new THREE.MeshStandardMaterial({ color: '#5e2a18', roughness: 0.7 }),
    soffit: new THREE.MeshStandardMaterial({ map: soffitTex, roughness: 0.7, side: THREE.BackSide }),
    teak: new THREE.MeshStandardMaterial({ map: teak, roughness: 0.55 }),
    teakDoor: new THREE.MeshStandardMaterial({ map: teakV, roughness: 0.42, color: '#d8c0a8' }),
    slat: new THREE.MeshStandardMaterial({ color: '#5a3520', roughness: 0.6 }),
    darkCore: new THREE.MeshStandardMaterial({ color: '#160b06', roughness: 1 }),
    valance: new THREE.MeshStandardMaterial({
      map: teak, alphaMap: T.valanceAlpha(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6,
    }),
    pillar: new THREE.MeshStandardMaterial({ map: pm, bumpMap: pb, bumpScale: 3, roughness: 0.5, metalness: 0.15 }),
    granite: new THREE.MeshStandardMaterial({ map: gm, roughness: 0.35, color: '#bdb3a8' }),
    stoneBase: new THREE.MeshStandardMaterial({ color: '#3d3833', roughness: 0.5 }),
    plaster: new THREE.MeshStandardMaterial({ color: '#5b2e1e', roughness: 0.9 }),
    ivory: new THREE.MeshStandardMaterial({ color: '#e9dcc4', roughness: 0.92 }),
    mural: new THREE.MeshStandardMaterial({ map: T.muralMap(), roughness: 0.75 }),
    frieze: new THREE.MeshStandardMaterial({ map: T.friezeMap(), roughness: 0.7 }),
    lattice: new THREE.MeshStandardMaterial({ map: T.latticeMap(), roughness: 0.4, metalness: 0.55 }),
    brass,
    gold,
    jasmine: new THREE.MeshStandardMaterial({ color: '#f6f1e4', roughness: 0.55, emissive: '#3a3528' }),
    marigold: new THREE.MeshStandardMaterial({ color: '#f08a12', roughness: 0.6, emissive: '#3a1400' }),
    rose: new THREE.MeshStandardMaterial({ color: '#b3122a', roughness: 0.6 }),
    flame: new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.1, 0.9), toneMapped: false }),
    frond: new THREE.MeshStandardMaterial({
      color: '#3c5428', alphaMap: T.frondAlpha(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85,
    }),
    trunk: new THREE.MeshStandardMaterial({ color: '#6a5a4a', roughness: 1 }),
    glow: new THREE.MeshBasicMaterial({
      map: T.glowMap(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      color: new THREE.Color(2.2, 1.5, 0.9), toneMapped: false,
    }),
    graniteTex: gm,
    graniteRoughTex: T.graniteRough(),
  };
}

let cache: ReturnType<typeof build> | null = null;
export const getMaterials = () => (cache ??= build());
export type Materials = ReturnType<typeof build>;
