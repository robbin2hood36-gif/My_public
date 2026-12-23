// sets/lake.js: a still lake with a wooden pier, far shore skyline, sun or moon low over the water.
// lake(g, t, cam, {mood, lights}) -> {GY, CX, M, WY}. GY = pier deck line, WY = water line.
import { E, V, mood, layer, backdrop, rr, seg, circle, linGrad, glow, alpha, shade, mix, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const lakeGround = () => E.H * V(0.8, 0.68);
export function lake(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = lakeGround(), CX = E.W / 2, WY = GY - V(170, 260);
  const night = (o.mood || 'dusk') === 'night', lights = o.lights ?? (night ? 0.25 : 0.12);
  const sx = CX + V(380, 200), sy = WY - V(150, 300);
  layer(g, cam, 0.12, (g) => {
    backdrop(g, M.sky);
    if (night) { FX.stars(g, t, { count: 160, area: [-E.W, -E.H, E.W * 3, E.H * 1.2 + WY - E.H * 0.2] }); FX.moon(g, sx, sy - 120, 46); }
    else FX.sun(g, sx, sy, 58, '#fff3dc', M.key, 5);
    FX.clouds(g, { y: WY - V(560, 900), h: 160, color: night ? '#9aa8d8' : '#ffe2c4', a: 0.12, seed: 4 });
  });
  layer(g, cam, 0.3, (g) => {                                     // far shore + city, lit windows grow with `lights`
    FX.hills(g, { y: WY + 4, amp: 70, color: mix(M.sky[M.sky.length - 1], M.dark, 0.7), seed: 3 });
    FX.skyline(g, { x: -E.W, y: WY + 2, w: E.W * 3, minH: 30, maxH: V(190, 300), color: shade(M.dark, -0.15), windowColor: M.practical, lit: lights, seed: 11 });
  });
  layer(g, cam, 0.45, (g) => {                                    // the still water: mirror gradient, sun/moon path, slow ripples
    g.fillStyle = linGrad(g, 0, WY, 0, E.H * 1.4, [shade(mix(M.sky[M.sky.length - 1], M.dark, 0.55), -0.1), shade(mix(M.sky[1] || M.sky[0], M.dark, 0.7), -0.2), shade(M.dark, -0.5)]);
    g.fillRect(-E.W, WY, E.W * 3, E.H * 2);
    const pc = night ? '#dfe6ff' : M.key, r = rng(7);
    for (let i = 0; i < 26; i++) { const y = WY + 8 + i * i * 1.1, w = (40 + i * 9) * (0.7 + 0.3 * Math.sin(t * 0.8 + i)), a = 0.5 * (1 - i / 26);
      g.fillStyle = alpha(pc, a); rr(g, sx - w / 2 + Math.sin(t * 0.6 + i * 1.7) * 6, y, w, 3 + i * 0.12, 2); g.fill(); }
    for (let i = 0; i < 14; i++) { const y = WY + 30 + r() * (E.H - WY), x = -E.W * 0.2 + r() * E.W * 1.4, w = 60 + r() * 160;
      g.fillStyle = alpha('#ffffff', 0.04 + 0.03 * Math.sin(t + i)); g.fillRect(x + Math.sin(t * 0.4 + i) * 12, y, w, 2); }
    glow(g, sx, WY + 20, 380, pc, night ? 0.12 : 0.22);
  });
  layer(g, cam, 0.9, (g) => {                                     // the pier: deck, planks, posts into the water
    const left = -E.W, right = CX + V(260, 120);
    g.fillStyle = linGrad(g, 0, GY - 16, 0, GY + 40, [shade(M.floor, 0.05), shade(M.floor, -0.35)]); g.fillRect(left, GY - 14, right - left, 40);
    for (let x = left; x < right; x += 46) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, GY - 14, 3, 40); }
    g.fillStyle = alpha(M.key, 0.35); g.fillRect(left, GY - 14, right - left, 3);
    for (let x = right - 30; x > left; x -= 260) { g.fillStyle = shade(M.dark, -0.35); g.fillRect(x, GY + 20, 22, E.H); }
    g.fillStyle = alpha('#000', 0.25); g.fillRect(left, GY + 26, right - left, 40);
  });
  return { GY, CX, M, WY, sx, sy };
}
