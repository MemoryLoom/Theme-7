import * as THREE from 'three';

/**
 * Procedural canvas textures. They stand in for photographed / scanned PBR sets
 * (see README → "Assets to replace") and keep the prototype free of network loads.
 */

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function make(w: number, h: number, draw: Draw, srgb = true, aniso = 8) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

const hsl = (h: number, s: number, l: number) => `hsl(${h},${s}%,${l}%)`;

/* ---------- Mangalore clay roof tiles (8 across × 10 rows per repeat) ---------- */
function drawTiles(ctx: CanvasRenderingContext2D, w: number, h: number, bump: boolean) {
  const r = rng(7);
  const cols = 8, rows = 10;
  const tw = w / cols, th = h / rows;
  ctx.fillStyle = bump ? '#000' : '#1d0d07';
  ctx.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = i * tw + 1, y = j * th, ww = tw - 2, hh = th - 1;
      const hue = 12 + r() * 9, sat = 42 + r() * 14, lit = 27 + r() * 10;
      const aged = r() < 0.18;
      const g = ctx.createLinearGradient(0, y, 0, y + hh);
      if (bump) {
        g.addColorStop(0, '#3a3a3a');
        g.addColorStop(0.85, '#b4b4b4');
        g.addColorStop(1, '#d8d8d8');
      } else {
        const l2 = aged ? lit - 7 : lit;
        g.addColorStop(0, hsl(hue, sat - 6, l2 - 10));
        g.addColorStop(0.8, hsl(hue, sat, l2 + 2));
        g.addColorStop(1, hsl(hue + 4, sat + 6, l2 + 12));
      }
      ctx.fillStyle = g;
      ctx.fillRect(x, y, ww, hh);
      // two raised interlock ribs
      for (const f of [0.28, 0.72]) {
        const rx = x + ww * f;
        ctx.fillStyle = bump ? 'rgba(255,255,255,0.55)' : `hsla(${hue + 3},${sat}%,${lit + 14}%,0.55)`;
        ctx.fillRect(rx - ww * 0.05, y + 2, ww * 0.06, hh - 3);
        ctx.fillStyle = bump ? 'rgba(0,0,0,0.5)' : 'rgba(20,6,2,0.45)';
        ctx.fillRect(rx + ww * 0.01, y + 2, ww * 0.025, hh - 3);
      }
      // exposed lip + cast shadow on row below
      ctx.fillStyle = bump ? '#fff' : hsl(hue + 4, sat + 8, lit + 15);
      ctx.fillRect(x, y + hh - th * 0.08, ww, th * 0.06);
      ctx.fillStyle = bump ? 'rgba(0,0,0,0.85)' : 'rgba(15,4,1,0.75)';
      ctx.fillRect(x, y + hh - th * 0.02, ww, th * 0.05);
      if (!bump) {
        // weathering speckle
        for (let k = 0; k < 40; k++) {
          ctx.fillStyle = r() < 0.5 ? 'rgba(40,20,10,0.18)' : 'rgba(255,210,170,0.08)';
          ctx.fillRect(x + r() * ww, y + r() * hh, 1 + r() * 3, 1 + r() * 2);
        }
      }
    }
  }
}
export const tileMap = () => make(512, 640, (c, w, h) => drawTiles(c, w, h, false));
export const tileBump = () => make(512, 640, (c, w, h) => drawTiles(c, w, h, true), false);

/* ---------- Teak wood ---------- */
export function wood(base = [26, 48, 20], seed = 3, vertical = false) {
  return make(512, 512, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = hsl(base[0], base[1], base[2]);
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    if (vertical) {
      ctx.translate(w, 0);
      ctx.rotate(Math.PI / 2);
    }
    for (let i = 0; i < 260; i++) {
      const y = r() * h;
      const dark = r() < 0.6;
      ctx.strokeStyle = dark ? `rgba(20,8,2,${0.08 + r() * 0.18})` : `rgba(255,190,130,${0.03 + r() * 0.06})`;
      ctx.lineWidth = 0.5 + r() * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      const amp = 1 + r() * 4, f = 0.005 + r() * 0.02, ph = r() * 6;
      for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y + Math.sin(x * f + ph) * amp);
      ctx.stroke();
    }
    ctx.restore();
  });
}

/* ---------- Polished dark granite slabs ---------- */
function drawGranite(ctx: CanvasRenderingContext2D, w: number, h: number, rough: boolean) {
  const r = rng(11);
  ctx.fillStyle = rough ? '#2a2a2a' : '#3a342e';
  ctx.fillRect(0, 0, w, h);
  const n = 2;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const v = (r() - 0.5) * 14;
      ctx.fillStyle = rough ? `rgb(${40 + v},${40 + v},${40 + v})` : `rgb(${58 + v},${51 + v},${45 + v})`;
      ctx.fillRect((i * w) / n, (j * h) / n, w / n, h / n);
    }
  for (let k = 0; k < 9000; k++) {
    const l = r();
    ctx.fillStyle = rough
      ? `rgba(${l * 120},${l * 120},${l * 120},0.25)`
      : l < 0.5
        ? 'rgba(15,12,10,0.5)'
        : `rgba(${150 + l * 60},${130 + l * 50},${110 + l * 40},0.22)`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
  ctx.strokeStyle = rough ? '#bbb' : 'rgba(10,8,6,0.9)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath(); ctx.moveTo((i * w) / n, 0); ctx.lineTo((i * w) / n, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, (i * h) / n); ctx.lineTo(w, (i * h) / n); ctx.stroke();
  }
}
export const graniteMap = () => make(1024, 1024, (c, w, h) => drawGranite(c, w, h, false));
export const graniteRough = () => make(512, 512, (c, w, h) => drawGranite(c, w, h, true), false);

/* ---------- Carved granite pillar with gilded relief panels ---------- */
function drawPillar(ctx: CanvasRenderingContext2D, w: number, h: number, bump: boolean) {
  const r = rng(21);
  ctx.fillStyle = bump ? '#555' : '#47423c';
  ctx.fillRect(0, 0, w, h);
  for (let k = 0; k < 3000; k++) {
    ctx.fillStyle = bump ? `rgba(0,0,0,${r() * 0.3})` : `rgba(${r() < 0.5 ? 20 : 120},${r() < 0.5 ? 18 : 110},16,0.18)`;
    ctx.fillRect(r() * w, r() * h, 2, 2);
  }
  const gold = (a = 1) => (bump ? `rgba(230,230,230,${a})` : `rgba(201,150,60,${a})`);
  const panels = 4;
  for (let p = 0; p < panels; p++) {
    const y0 = (p / panels) * h + 10, ph = h / panels - 20;
    ctx.strokeStyle = gold();
    ctx.lineWidth = 5;
    ctx.strokeRect(14, y0, w - 28, ph);
    ctx.lineWidth = 2;
    ctx.strokeRect(24, y0 + 10, w - 48, ph - 20);
    // stylised lotus medallion
    const cx = w / 2, cy = y0 + ph / 2, R = Math.min(w, ph) * 0.3;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.fillStyle = gold(0.9);
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.55, R * 0.42, R * 0.14, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = bump ? '#222' : '#2b2620';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gold();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.16, 0, Math.PI * 2); ctx.fill();
    // creeper ticks along the frame
    for (let t = 0; t < 10; t++) {
      ctx.beginPath();
      ctx.arc(36 + t * ((w - 72) / 9), y0 + 18, 4, 0, Math.PI * 2);
      ctx.arc(36 + t * ((w - 72) / 9), y0 + ph - 18, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
export const pillarMap = () => make(256, 1024, (c, w, h) => drawPillar(c, w, h, false));
export const pillarBump = () => make(256, 1024, (c, w, h) => drawPillar(c, w, h, true), false);

/* ---------- Kerala-mural-inspired wall panel (abstract botanical, no figures) ---------- */
export const muralMap = () =>
  make(1024, 768, (ctx, w, h) => {
    const r = rng(31);
    ctx.fillStyle = '#b8862f';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * 0.7);
    g.addColorStop(0, 'rgba(240,190,90,0.5)');
    g.addColorStop(1, 'rgba(90,40,10,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // creepers
    ctx.lineCap = 'round';
    for (let v = 0; v < 26; v++) {
      ctx.strokeStyle = r() < 0.5 ? '#3f5a2a' : '#2f4521';
      ctx.lineWidth = 4 + r() * 5;
      ctx.beginPath();
      let x = r() * w, y = h;
      ctx.moveTo(x, y);
      for (let s = 0; s < 8; s++) {
        const nx = x + (r() - 0.5) * 220, ny = y - 60 - r() * 90;
        ctx.quadraticCurveTo(x + (r() - 0.5) * 200, (y + ny) / 2, nx, ny);
        x = nx; y = ny;
        ctx.fillStyle = '#4b6b30';
        ctx.beginPath();
        ctx.ellipse(x, y, 18, 7, r() * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // lotus blooms
    for (let k = 0; k < 18; k++) {
      const cx = 60 + r() * (w - 120), cy = 60 + r() * (h - 120), R = 22 + r() * 30;
      const col = r() < 0.6 ? '#a8321f' : '#efe2c4';
      for (let p = 0; p < 8; p++) {
        const a = -Math.PI / 2 + (p - 3.5) * 0.32;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.5, R * 0.55, R * 0.2, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(40,15,5,0.6)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = '#e2b13c';
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.18, 0, Math.PI * 2); ctx.fill();
    }
    // frames: deep red inner, gilt outer
    ctx.lineWidth = 26; ctx.strokeStyle = '#6e1c12'; ctx.strokeRect(13, 13, w - 26, h - 26);
    ctx.lineWidth = 10; ctx.strokeStyle = '#d4a443'; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.lineWidth = 4; ctx.strokeRect(32, 32, w - 64, h - 64);
    // aged pigment
    for (let k = 0; k < 4000; k++) {
      ctx.fillStyle = `rgba(60,30,10,${r() * 0.12})`;
      ctx.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4);
    }
  });

/* ---------- Painted frieze band on the upper storey ---------- */
export const friezeMap = () =>
  make(1024, 96, (ctx, w, h) => {
    ctx.fillStyle = '#2d4a3a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d4a443';
    ctx.fillRect(0, 0, w, 8);
    ctx.fillRect(0, h - 8, w, 8);
    const n = 16;
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * (w / n), cy = h / 2;
      ctx.fillStyle = i % 2 ? '#a8321f' : '#efe2c4';
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 14, 6, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#d4a443';
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7da05a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx + 26, cy); ctx.bezierCurveTo(cx + 34, cy - 20, cx + 44, cy + 20, cx + w / n - 26, cy); ctx.stroke();
    }
  });

/* ---------- Scalloped timber eave valance (alpha) ---------- */
export const valanceAlpha = () =>
  make(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h * 0.42);
    const n = 8, rr = w / n / 2;
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.arc(rr + i * rr * 2, h * 0.42, rr, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = '#000';
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.arc(rr + i * rr * 2, h * 0.5, rr * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  }, false);

/* ---------- Gilded lattice for mukhappu gables ---------- */
export const latticeMap = () =>
  make(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3a120c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d6a842';
    ctx.lineWidth = 6;
    const s = 48;
    for (let x = -h; x < w + h; x += s) {
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h * 0.6, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x - h * 0.6, 0); ctx.stroke();
    }
    // central sun / chakra motif
    const cx = w / 2, cy = h * 0.42;
    ctx.fillStyle = '#3a120c';
    ctx.beginPath(); ctx.arc(cx, cy, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d6a842';
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70, 34, 9, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a120c';
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
  });

/* ---------- Coconut frond leaflets (alpha) ---------- */
export const frondAlpha = () =>
  make(128, 512, (ctx, w, h) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#fff';
    ctx.fillRect(w / 2 - 2, 0, 4, h);
    for (let y = 6; y < h; y += 7) {
      const t = y / h;
      const len = (w / 2) * (0.25 + 0.75 * Math.sin(Math.PI * (1 - t) * 0.95 + 0.1));
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.lineTo(w / 2 - len, y + 22 * (1 - t) + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.lineTo(w / 2 + len, y + 22 * (1 - t) + 4); ctx.stroke();
    }
  }, false);

/* ---------- Warm interior glow ---------- */
export const glowMap = () =>
  make(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.55, 4, w / 2, h * 0.55, w * 0.55);
    g.addColorStop(0, 'rgba(255,236,200,1)');
    g.addColorStop(0.35, 'rgba(255,170,80,0.65)');
    g.addColorStop(1, 'rgba(120,40,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
