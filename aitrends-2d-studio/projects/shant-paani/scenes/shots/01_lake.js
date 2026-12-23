// shots/01_lake.js: "Still water runs deep" - the lake, the quiet one, the noisy one, and work that speaks.
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, key, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, headPos } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { lake } from '../sets/lake.js';
import { HERO, LOUD } from '../cast.js';

const SIT_TAB = { ...POSES.sit, eF: [20, -112], hF: [36, -124], eB: [14, -110], hB: [30, -122] };
function seated(g, x, GY, s, facing, outfit, pose, expr, rim, extra = {}) {
  g.save(); g.translate(x, 0); g.scale(facing, 1); FX.stool(g, -14 * s, GY - 12, s, '#1a1420'); g.restore();
  drawFigure(g, { x, y: GY - 12, s, facing, outfit, pose, expr, rim, ...extra });
}

// s001: establishing wide. Mirror-still lake at dusk, the quiet one alone at the end of the pier.
registerShot('s001', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), cam = { z: 1 + 0.07 * p, x: 30 * p };
  const { GY, CX, M } = lake(g, t, cam, { mood: 'dusk' });
  layer(g, cam, 1, (g) => seated(g, CX + V(170, 60), GY, V(0.9, 1.1), 1, HERO, breathe(POSES.sit, t, 1, 1), 'neutral', { color: M.rim, dir: [1, -0.4], w: 4 }, { blink: (t % 3.1) > 3.0 }));
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3, speed: 6 });
  FX.lensStreak(g, CX + V(380, 200), E.H * 0.5, E.W * 1.3, '#ffe0b0', 0.14);
} });

// s002: "vah gehra hota hai" - the camera sinks below the calm surface into deep, dark water.
registerShot('s002', { draw(g, t, info) {
  const M = mood('dusk'), p = ease.inOut(prog(t, 0, info.dur)), dy = -V(700, 900) * p;
  g.save(); g.translate(0, dy);
  const SY = E.H * 0.42;                                           // water surface
  g.fillStyle = linGrad(g, 0, -E.H, 0, SY, [M.sky[0], M.sky[M.sky.length - 1]]); g.fillRect(-E.W, -E.H, E.W * 3, SY + E.H);
  FX.sun(g, E.W * 0.68, SY - 90, 50, '#fff3dc', M.key, 4);
  g.fillStyle = shade(M.floor, -0.3); g.fillRect(-E.W, SY - 40, E.W * 1.45, 26);          // pier deck at the top
  for (let x = E.W * 0.4; x > -E.W; x -= 260) { g.fillStyle = shade(M.dark, -0.4); g.fillRect(x, SY - 20, 20, 520); }
  g.fillStyle = linGrad(g, 0, SY, 0, SY + E.H * 2.2, ['#2f6f86', '#173c58', '#0b1a30', '#04070f']); g.fillRect(-E.W, SY, E.W * 3, E.H * 2.4);
  g.fillStyle = alpha('#d8f2ff', 0.55); g.fillRect(-E.W, SY - 2, E.W * 3, 3);
  FX.godRays(g, E.W * 0.68, SY, { count: 8, angle: Math.PI / 2 + 0.15, spread: 0.7, len: E.H * 1.9, color: '#bfe6ff', a: 0.09, t });
  const r = rng(4);
  for (let i = 0; i < 7; i++) {                                    // fish silhouettes drifting at different depths
    const fy = SY + 260 + r() * E.H * 1.4, sp = 40 + r() * 50, fx = ((r() * E.W + t * sp) % (E.W + 200)) - 100, s = 0.6 + r() * 0.8, c = alpha('#020409', 0.55 + 0.4 * (fy - SY) / (E.H * 1.6));
    g.fillStyle = c; g.beginPath(); g.ellipse(fx, fy, 34 * s, 12 * s, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(fx - 30 * s, fy); g.lineTo(fx - 52 * s, fy - 14 * s); g.lineTo(fx - 52 * s, fy + 14 * s); g.closePath(); g.fill();
  }
  for (let i = 0; i < 26; i++) { const bx = E.W * 0.2 + r() * E.W * 0.6, by = SY + E.H * 1.8 - ((t * 120 + r() * E.H * 1.8) % (E.H * 1.8)), br = 2 + r() * 6;
    ring(g, bx + Math.sin(t * 2 + i) * 6, by, br, 1.5, alpha('#d8f2ff', 0.45)); }
  // depth line: a gold measure dropping from the surface into the dark, as "gehra" is spoken
  const d = ease.out(prog(t, 0.25, info.dur)), x = E.W * 0.82;
  seg(g, [[x, SY + 10], [x, SY + 10 + d * E.H * 1.25]], 4, '#ffc66e');
  for (let k = 1; k < 7; k++) { const yy = SY + k * 180; if (yy < SY + d * E.H * 1.25) seg(g, [[x - 18, yy], [x + 18, yy]], 3, alpha('#ffc66e', 0.8)); }
  glow(g, x, SY + 10 + d * E.H * 1.25, 60, '#ffc66e', 0.6);
  g.restore();
  FX.dust(g, t, { count: 40, color: '#bfe6ff', a: 0.25, speed: -8 });
} });

// s003: "jo insaan kam bolta hai" - the noisy one talks and talks, the quiet one just listens.
registerShot('s003', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), cam = { z: 1.22 + 0.05 * p, x: -40 + 30 * p, y: 60 };
  const { GY, CX, M } = lake(g, t, cam, { mood: 'dusk' });
  const rim = { color: M.rim, dir: [1, -0.4], w: 4 }, s = V(1.55, 1.6);
  layer(g, cam, 1, (g) => {
    const hx = CX - V(220, 160), lx = CX + V(150, 150);
    seated(g, hx, GY, s, 1, HERO, breathe(POSES.sit, t, 1, 1), t > 1.2 ? 'smile' : 'neutral', rim, { look: [0.6, -0.1], blink: (t % 2.9) > 2.8 });
    const lp = breathe(posesAt(t, [[0, 'talk'], [0.45, 'explain'], [0.95, 'talk'], [1.4, 'point']]), t, 1, 3);
    const lo = { x: lx, y: GY - 12, s, facing: -1, outfit: LOUD, pose: lp, expr: 'happy', rim, talk: 0.35 + 0.65 * Math.abs(Math.sin(t * 13)), blink: (t % 3.4) > 3.3 };
    drawFigure(g, lo); const [hx2, hy2, hr] = headPos(lo);
    FX.rings(g, hx2, hy2, t, { count: 3, r0: hr * 1.3, r1: hr * 4, color: '#ffe2c4', a: 0.55, speed: 1.8, w: 3 });
  });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3, speed: 6 });
} });

// s004: "vah zyada samajhta hai" - giant face of the quiet one; the realisation lands on "samajhta".
registerShot('s004', { draw(g, t, info) {
  const M = mood('dusk');
  blurLayer(g, 14, (g) => lake(g, t, { z: 1.6, x: 120, y: 40 }, { mood: 'dusk' })); veil(g, '#120a14', 0.38);
  const r = V(300, 330) * (1 + 0.05 * ease.inOut(t / info.dur)), cx = E.W * V(0.42, 0.5), cy = E.H * V(0.6, 0.55);
  const k = prog(t, 0.5, 0.9);
  bigFace(g, cx, cy, r, { outfit: HERO, expr: k > 0.5 ? 'smile' : 'thinking', look: [0.35, -0.15], rimColor: M.rim, rimSide: 1, blink: (t % 3.0) > 2.9 });
  if (k > 0) { glow(g, cx + r * 0.95, cy - r * 0.95, 170 * k, '#ffc66e', 0.45); FX.sparkle(g, cx + r * 0.95, cy - r * 0.95, 26 * ease.outBack(k), '#fff3d6', 0.95); }
  FX.dust(g, t, { count: 24, color: '#ffe2bd', a: 0.25, speed: 5 });
} });

// s005: "shor mat karo..." - freeze. The talker stops mid-gesture; his noise rings hang, then fade to silence.
registerShot('s005', { draw(g, t, info) {
  const cam = { z: 1.35 + 0.04 * ease.inOut(t / info.dur), x: 120, y: 80 };
  const { GY, CX, M } = lake(g, 0.6, cam, { mood: 'dusk' });       // world frozen at one instant
  const rim = { color: '#cfe0ff', dir: [1, -0.4], w: 4 }, s = V(1.55, 1.6);
  layer(g, cam, 1, (g) => {
    const lo = { x: CX + V(150, 150), y: GY - 12, s, facing: -1, outfit: LOUD, pose: POSES.explain, expr: t > 0.5 ? 'surprised' : 'happy', rim, talk: 0.8 };
    drawFigure(g, lo); const [x, y, hr] = headPos(lo), fade = 1 - prog(t, 0.2, 0.85);
    for (let k = 1; k <= 3; k++) ring(g, x, y, hr * (1.3 + k * 0.9), 3, alpha('#e8f2ff', 0.6 * fade));
  });
  veil(g, '#1c3a6a', 0.22);
  FX.drops(g, 0.6, { count: 40, rMin: 2, rMax: 8, color: '#cfe0ff' });
  blurLayer(g, 10, (g) => seated(g, CX - V(380, 240), GY + 60, V(2.2, 2.2), 1, HERO, POSES.sit, 'neutral', { color: M.rim, dir: [1, -0.4], w: 5 }), cam, 1.6);
} });

// s006: "apne kaam ko bolne do" - night. The quiet one works under a lamp; across the lake the city lights up.
registerShot('s006', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), cam = { z: 1.14 - 0.12 * p, x: -20 * p };
  const lights = lerp(0.04, 0.62, ease.inOut(prog(t, 0.2, info.dur - 0.3)));
  const { GY, CX, M } = lake(g, t, cam, { mood: 'night', lights });
  layer(g, cam, 1, (g) => {
    const lx = CX - V(60, 0);
    FX.lampPost(g, lx - V(120, 90), GY - 12, V(300, 360), { light: M.practical });
    FX.pool(g, lx - V(40, 30), GY - 6, 220, 30, M.practical, 0.3);
    const hx = CX + V(120, 60);
    seated(g, hx, GY, V(1.15, 1.3), 1, HERO, breathe(SIT_TAB, t, 1, 1), t > 1.4 ? 'smile' : 'determined', { color: M.practical, dir: [-1, -0.4], w: 4 }, { prop: { type: 'tablet', glow: '#9fe6ff' }, look: [0.4, 0.3] });
    glow(g, hx + 45, GY - 150, 90, '#9fe6ff', 0.25);
  });
  const sp = prog(t, 1.4, 2.0);
  if (sp > 0) FX.sparkle(g, CX + V(380, 200), E.H * 0.42, 30 * ease.outBack(sp), '#ffe7b0', 0.9);
  FX.dust(g, t, { count: 22, color: '#cfe0ff', a: 0.22, speed: 4 });
} });
