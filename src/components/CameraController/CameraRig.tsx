import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { rig } from '../../hooks/useExperience';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Approach: past the deepasthambham (glancing at it) to the foot of the steps. */
const pathA = new THREE.CatmullRomCurve3([v(3.8, 1.65, 24), v(3.4, 1.65, 17.5), v(2.5, 1.65, 12.5), v(2.1, 1.65, 8.4), v(0.7, 1.65, 5.6), v(0, 1.65, 4.4)]);
const lookA = new THREE.CatmullRomCurve3([v(0.2, 3.3, 0), v(0.1, 3.4, 0), v(0.1, 3.9, 9.4), v(0, 3.1, 0), v(0, 2.75, -1.4), v(0, 2.6, -1.4)]);
/** Entry: up the steps, through the doors and down the lamp-lit hall. */
const pathB = new THREE.CatmullRomCurve3([v(0, 1.65, 4.4), v(0, 1.95, 3.3), v(0, 2.25, 1.7), v(0, 2.25, -1.4), v(0, 2.25, -5), v(0, 2.2, -9.5)]);
const lookB = new THREE.CatmullRomCurve3([v(0, 2.6, -1.4), v(0, 2.5, -6), v(0, 2.35, -12), v(0, 2.25, -20), v(0, 2.2, -26), v(0, 2.2, -28)]);
const lenA = pathA.getLength();
const lenB = pathB.getLength();
const STRIDE = 0.78; // metres per step

/**
 * First-person cinematic camera. Position/look come from spline progress written by GSAP (`rig`);
 * this adds natural head-bob while walking, idle breathing, pointer parallax and drag-to-look
 * (mouse or touch), which eases back toward the path whenever the camera is moving.
 */
export function CameraRig() {
  const { camera, gl, size } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const drag = useRef({ active: false, x: 0, y: 0, yaw: 0, pitch: 0 });
  const smooth = useRef({ yaw: 0, pitch: 0, px: 0, py: 0 });

  useEffect(() => {
    const el = gl.domElement;
    el.style.touchAction = 'none';
    const down = (e: PointerEvent) => {
      drag.current.active = true;
      drag.current.x = e.clientX;
      drag.current.y = e.clientY;
      el.setPointerCapture?.(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;
      const k = 0.0032 * (e.pointerType === 'touch' ? 1.3 : 1);
      d.yaw = THREE.MathUtils.clamp(d.yaw + (e.clientX - d.x) * k, -0.9, 0.9);
      d.pitch = THREE.MathUtils.clamp(d.pitch + (e.clientY - d.y) * k, -0.35, 0.45);
      d.x = e.clientX;
      d.y = e.clientY;
    };
    const up = () => (drag.current.active = false);
    const reset = () => { drag.current.yaw = 0; drag.current.pitch = 0; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('dblclick', reset);
    window.addEventListener('camera:reset', reset);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      el.removeEventListener('dblclick', reset);
      window.removeEventListener('camera:reset', reset);
    };
  }, [gl]);

  useFrame(({ clock, pointer }, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const t = clock.elapsedTime;
    if (rig.b > 0) {
      pathB.getPointAt(rig.b, pos);
      lookB.getPoint(rig.b, look);
    } else {
      pathA.getPointAt(rig.a, pos);
      lookA.getPoint(rig.a, look);
    }
    // walking head-bob and sway, tied to distance travelled
    const dist = rig.a * lenA + rig.b * lenB;
    const ph = (dist / STRIDE) * Math.PI;
    pos.y += Math.abs(Math.sin(ph)) * 0.035 * rig.walk - 0.017 * rig.walk;
    pos.x += Math.sin(ph) * 0.012 * rig.walk;
    pos.y += Math.sin(t * 0.55) * 0.008; // breathing
    cam.position.copy(pos);
    cam.lookAt(look);

    // drag-to-look; drifts back when the cinematic is moving
    const d = drag.current;
    if (!d.active && rig.walk > 0.05) {
      d.yaw *= 1 - Math.min(dt * 0.8, 1);
      d.pitch *= 1 - Math.min(dt * 0.8, 1);
    }
    const s = smooth.current;
    const a = 1 - Math.exp(-dt * 5);
    s.yaw += (d.yaw - s.yaw) * a;
    s.pitch += (d.pitch - s.pitch) * a;
    // gentle pointer parallax on desktop
    s.px += (pointer.x * 0.035 - s.px) * a;
    s.py += (pointer.y * 0.02 - s.py) * a;
    cam.rotateY(s.yaw - s.px);
    cam.rotateX(s.pitch + s.py);
    cam.rotateZ(Math.sin(ph) * 0.004 * rig.walk); // subtle roll per step

    const aspect = size.width / size.height;
    const fov = rig.fov * (aspect < 1 ? 1.45 : aspect < 1.3 ? 1.15 : 1);
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}
