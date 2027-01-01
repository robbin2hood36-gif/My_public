import { THREE, V, C, paint, std, canvas, tex, rnd, clamp, lerp, ss } from './core.js';
const Q = () => new THREE.Quaternion(), M4 = () => new THREE.Matrix4();
const basis = (x, n) => { const X = x.clone().normalize(), N = n.clone().addScaledVector(X, -n.dot(X)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(M4().makeBasis(X, N, V().crossVectors(X, N))); };

// ---------- materials
const engrave = canvas(512, 512, (g, w, h) => {      // ornament relief for gold
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.lineWidth = 5;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 128 + 64, Y = y * 128 + 64; for (let k = 0; k < 8; k++) { g.save(); g.translate(X, Y); g.rotate(k * Math.PI / 4); g.beginPath(); g.ellipse(0, 30, 9, 24, 0, 0, 7); g.fillStyle = '#c8c8c8'; g.fill(); g.strokeStyle = '#303030'; g.stroke(); g.restore(); } g.beginPath(); g.arc(X, Y, 12, 0, 7); g.fillStyle = '#f0f0f0'; g.fill(); g.stroke(); }
  for (let y = 0; y <= 4; y++) { g.fillStyle = '#303030'; g.fillRect(0, y * 128 - 5, w, 10); for (let x = 0; x < 32; x++) { g.beginPath(); g.arc(x * 16 + 8, y * 128, 5, 0, 7); g.fillStyle = '#e8e8e8'; g.fill(); } }
});
let _m; export function mats() {
  if (_m) return _m; const bt = (x, y) => tex(engrave, { data: true, repeat: [x, y] });
  const gold = (x = 3, y = 1, bs = 2.2) => paint(new THREE.MeshStandardMaterial({ color: '#d99a45', metalness: .92, roughness: .34, bumpMap: bt(x, y), bumpScale: bs, envMapIntensity: 1.5 }), { brush: .12, scale: 14, rim: .7 });
  return _m = { gold, goldPlain: paint(new THREE.MeshStandardMaterial({ color: '#dfa050', metalness: .92, roughness: .28, envMapIntensity: 1.5 }), { brush: .1, scale: 12, rim: .7 }),
    gem: c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .08, metalness: .0, clearcoat: 1, clearcoatRoughness: .03, emissive: C(c).multiplyScalar(.22), envMapIntensity: 2 }),
    pearl: new THREE.MeshPhysicalMaterial({ color: '#fbf2e2', roughness: .25, clearcoat: .7, envMapIntensity: 1.1 }), cloth: (c, o = {}) => std(c, { side: THREE.DoubleSide, roughness: .75, ...o }, { brush: .18, scale: 10, sub: .25 }),
    thread: std('#f7efe0', { roughness: .9 }, { brush: .05 }) };
}
const mesh = (g, m, o = {}) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; if (o.p) x.position.set(...o.p); if (o.r) x.rotation.set(...o.r); if (o.s) x.scale.set(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s])); return x; };
export { mesh };
const ringPts = (rx, rz, n, f = () => 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return V(Math.sin(a) * rx, f(a), Math.cos(a) * rz); });
export const beads = (pts, r, mat, sz = () => 1) => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 9), mat, pts.length), m = M4(); pts.forEach((p, i) => { const s = sz(i); m.makeScale(s, s, s).setPosition(p); im.setMatrixAt(i, m); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im; };
const tube = (pts, r, mat, closed = false, n = 120) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), n, r, 10, closed), mat);
/** pointed leaf / petal with a raised middle */
const petal = (w, h, d, bend = 0) => { const g = new THREE.PlaneGeometry(1, 1, 14, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + .5, wv = Math.pow(Math.sin(Math.PI * Math.pow(v, .62)), .75) * (1 - v * .1) + .0; const x = u * w * .5 * wv; p.setXYZ(i, x, v * h, d * (1 - u * u) * Math.sin(Math.PI * clamp(v * .96 + .02)) + bend * v * v); } g.computeVertexNormals(); return g; };
const lathe = (pts, n = 72) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);

function eyeTex(iris, dark) {
  return tex(canvas(1024, 512, (g, w, h) => {
    const cx = 512, cy = 256; const s = g.createRadialGradient(cx, cy, 60, cx, cy, 330); s.addColorStop(0, '#fffaf0'); s.addColorStop(.6, '#f6e8d8'); s.addColorStop(1, '#d9a48c'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    const R = 108; const i = g.createRadialGradient(cx, cy + 18, 8, cx, cy, R); i.addColorStop(0, iris[0]); i.addColorStop(.62, iris[1]); i.addColorStop(.93, iris[2]); i.addColorStop(1, '#160a06'); g.fillStyle = i; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    for (let k = 0; k < 90; k++) { const a = k / 90 * 6.283 + rnd(k) * .06; g.strokeStyle = k % 2 ? 'rgba(255,224,150,.28)' : 'rgba(60,20,5,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42); g.lineTo(cx + Math.cos(a) * (70 + rnd(k + 9) * 18), cy + Math.sin(a) * (70 + rnd(k + 9) * 18)); g.stroke(); }
    g.fillStyle = dark; g.beginPath(); g.arc(cx, cy, 46, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(cx - 32, cy - 36, 17, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(cx + 30, cy + 34, 8, 0, 7); g.fill();
  }));
}
/** eyes with lids, brows; head units */
function face(head, o) {
  const out = { lids: [], eyes: [], brows: [] }, r = o.eyeR, lidM = std(o.lid, { roughness: .6, side: THREE.DoubleSide }, { brush: .06, scale: 6, sub: .3 }), kohl = new THREE.MeshStandardMaterial({ color: '#1c0d0a', roughness: .5 }), et = eyeTex(o.iris, '#0b0503');
  for (const s of [1, -1]) {
    const e = new THREE.Group(); e.position.set(s * o.eye[0], o.eye[1], o.eye[2]); e.rotation.y = s * (o.splay ?? .12); head.add(e);
    const ball = mesh(new THREE.SphereGeometry(r, 48, 32).rotateY(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: et, roughness: .25, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .9 })); ball.castShadow = false; e.add(ball);
    const half = up => { const g = new THREE.Group(), cap_ = mesh(new THREE.SphereGeometry(r * 1.055, 40, 16, 0, 6.2832, 0, Math.PI / 2), lidM); if (!up) cap_.scale.y = -1; g.add(cap_); const k = mesh(new THREE.TorusGeometry(r * 1.06, up ? r * .050 : r * .018, 8, 48, Math.PI).rotateX(Math.PI / 2), kohl); g.add(k); k.castShadow = false; e.add(g); return g; };
    out.lids.push([half(true), half(false), s]); out.eyes.push(ball);
    const b = new THREE.Group(); b.position.set(s * o.brow[0], o.brow[1], o.brow[2]); head.add(b); const pos = [], N = o.browN ?? 130, col = C(o.browC);
    for (let i = 0; i < N; i++) { const u = rnd(i * 3.1 + 5), v = rnd(i * 7.7 + 2) - .5, L = o.browL * (.8 + .5 * rnd(i)), x = lerp(-.20, .27, u), y = .085 * Math.sin(u * 2.5) + v * .062 * (1.15 - u) * (o.browH ?? 1), z = -.30 * Math.pow(Math.max(u - .15, 0), 1.7) + .02, a = lerp(1.0, -.15, Math.pow(u, .6)) + (rnd(i + 40) - .5) * .4; const d = V(Math.cos(a) * s, Math.sin(a), .25 - u * .5).normalize(), p = V(x * s, y, z), w = V(-d.y, d.x, 0).multiplyScalar(.011); for (const q of [p.clone().sub(w), p.clone().add(w), p.clone().addScaledVector(d, L)]) pos.push(q.x, q.y, q.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const nn = new Float32Array(pos.length); for (let i = 0; i < nn.length; i += 3) { nn[i] = s * .25; nn[i + 1] = .35; nn[i + 2] = .9; } g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); b.add(mesh(g, paint(new THREE.MeshStandardMaterial({ color: col, roughness: .8, side: THREE.DoubleSide, emissive: col, emissiveIntensity: .03 }), { brush: 0, rim: .3, fur: true }))); out.brows.push([b, s, b.position.clone()]);
  }
  /** open 0..1 (1 = wide), look [x,y] rad, brow: lift, tilt (+ = sad/inner up, - = stern) */
  out.set = ({ open = .74, look = [0, 0], lift = 0, tilt = 0, squint = 0 }) => {
    out.lids.forEach(([u, l, s]) => { u.rotation.x = lerp(.36, -.66, open); l.rotation.x = lerp(.34, .56, clamp(open * 1.5)) - squint * .35; u.rotation.z = s * (o.tiltEye ?? 0); l.rotation.z = s * (o.tiltEye ?? 0) * .8; });
    out.eyes.forEach(e => e.rotation.set(look[1], look[0], 0)); out.brows.forEach(([b, s, p]) => { b.position.y = p.y + lift * .09; b.rotation.z = -s * tilt * .4 + s * (o.browTilt ?? .0); });
  }; out.set({}); return out;
}

export class Character {
  constructor(model, o) {
    this.m = model; this.o = o; this.root = new THREE.Group(); this.bone = {}; this.bind = {}; const list = [];
    for (const [n, par, p] of model.bones) { const b = new THREE.Bone(); b.name = n; const w = V(...p); this.bind[n] = w; b.position.copy(par ? w.clone().sub(this.bind[par]) : w); (par ? this.bone[par] : this.root).add(b); this.bone[n] = b; list.push(b); }
    this.root.updateMatrixWorld(true); this.skel = new THREE.Skeleton(list); this.tw = {}; this.skinned = [];
    this.reset();
  }
  skin(key, mat, shadow = true) { const s = new THREE.SkinnedMesh(this.m.g[key], mat); s.frustumCulled = false; s.castShadow = shadow; s.receiveShadow = true; this.root.add(s); s.bind(this.skel, new THREE.Matrix4()); this.skinned.push(s); return s; }
  reset() { for (const [n, par] of this.m.bones) { const b = this.bone[n]; b.quaternion.identity(); b.position.copy(par ? this.bind[n].clone().sub(this.bind[par]) : this.bind[n]); } }
  /** root-space rotation of a bone */
  rq(n) { let q = Q(), b = this.bone[n]; while (b && b !== this.root) { q.premultiply(b.quaternion); b = b.parent; } return q; }
  rp(n) { const v = V(); let b = this.bone[n]; v.copy(b.position); b = b.parent; while (b && b !== this.root) { v.applyQuaternion(b.quaternion).add(b.position); b = b.parent; } return v; }
  setR(n, q) { const p = this.rq(this.m.bones.find(b => b[0] === n)[1]); this.bone[n].quaternion.copy(p.invert().multiply(q)); }
  e(n, x = 0, y = 0, z = 0) { this.bone[n].quaternion.setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); return this; }
  limb(a, b, c, T, pole, bendN, twist = 0) {     // two-bone IK, root space
    const S = this.rp(a), l1 = this.bind[a].distanceTo(this.bind[b]), l2 = this.bind[b].distanceTo(this.bind[c]); const D = T.clone().sub(S); let d = clamp(D.length(), .05, (l1 + l2) * .9995); D.normalize();
    const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), P = pole.clone().addScaledVector(D, -pole.dot(D)).normalize(), E = S.clone().addScaledVector(D, l1 * ca).addScaledVector(P, l1 * Math.sqrt(1 - ca * ca)), W = S.clone().addScaledVector(D, d);
    const u = E.clone().sub(S), f = W.clone().sub(E), n = V().crossVectors(P, D).multiplyScalar(-1);      // hinge axis (E side is the pole side)
    const b1 = this.bind[b].clone().sub(this.bind[a]), b2 = this.bind[c].clone().sub(this.bind[b]);
    this.setR(a, basis(u, n).multiply(basis(b1, bendN).invert())); this.setR(b, basis(f, n).multiply(basis(b2, bendN).invert())); return W;
  }
  /** s='L'|'R'; T = wrist target; fingers, palm = directions (root space) */
  arm(s, T, { pole = V(s === 'L' ? .6 : -.6, -.6, -.6), fingers, palm, clav = [0, 0] } = {}) {
    const x = s === 'L' ? 1 : -1; this.e(`clav${s}`, 0, x * clav[1], x * clav[0]); const d = V(x * .64, -.768, 0), bn = V().crossVectors(d, V(0, 0, 1));
    this.limb(`arm${s}`, `fore${s}`, `hand${s}`, T, pole, bn.multiplyScalar(1)); this.hand(s, fingers, palm);
  }
  hand(s, fingers, palm) { const x = s === 'L' ? 1 : -1, d = V(x * .64, -.768, 0), pn = V(-x * .768, -.64, 0); if (!fingers) { this.bone[`hand${s}`].quaternion.identity(); return; } this.setR(`hand${s}`, basis(fingers, palm).multiply(basis(d, pn).invert())); }
  leg(s, T, { pole = V(0, 0, 1), foot = V(0, 0, 1), up = V(0, 1, 0) } = {}) { const d = V(0, -1, 0); this.limb(`leg${s}`, `shin${s}`, `foot${s}`, T, pole, V().crossVectors(V(0, 0, 1), d).multiplyScalar(-1)); this.setR(`foot${s}`, basis(foot, up).multiply(basis(V(0, 0, 1), V(0, 1, 0)).invert())); }
  handPose(s, k) { for (const h of this.hands[s]) h[1].visible = h[0] === k; }
  buildHands(mat) { this.hands = { L: [], R: [] }; for (const s of ['L', 'R']) for (const k of ['open', 'point', 'grip']) { const m = mesh(this.m.g['hand_' + k], mat); if (s === 'R') m.scale.x = -1; this.bone['hand' + s].add(m); this.hands[s].push([k, m]); m.visible = k === 'open'; } }
  headGroup() { const g = new THREE.Group(), hc = V(...this.m.headCentre); g.scale.setScalar(this.m.headScale); g.position.copy(hc.sub(this.bind.head)); this.bone.head.add(g); this.head = g; return g; }
  at(bone, obj, p, r) { const w = V(...p).sub(this.bind[bone]); obj.position.copy(w); if (r) obj.rotation.set(...r); this.bone[bone].add(obj); return obj; }
  /** drape points on the sculpted torso (bind pose): ray from just outside towards a centre */
  drape(pts, off, ctr = V(0, 1.41, -.01), key = 'body', R = .32) { const rc = new THREE.Raycaster(), ms = new THREE.Mesh(this.m.g[key], new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); return pts.map(p => { const c = typeof ctr === 'function' ? ctr(p) : ctr, d = p.clone().sub(c).normalize(); rc.set(c.clone().addScaledVector(d, R), d.clone().negate()); const h = rc.intersectObject(ms)[0]; return h ? h.point.addScaledVector(d, off) : p; }); }
}

/** furry tail following a curve: blades + tube, rebuilt every frame */
export class Tail {
  constructor(L = 1.55, r = .027, pal = ['#b5651f', '#f0c98c', '#7a3a12'], N_ = 5200, mat = null) {
    this.L = L; this.r = r; const n = this.n = 56, k = this.k = 12, N = this.N = N_; const g = this.g = new THREE.BufferGeometry(), nv = (n + 1) * k + N * 5; this.p = new Float32Array(nv * 3); this.nn = new Float32Array(nv * 3); const c = new Float32Array(nv * 3), ix = [];
    const a = C(pal[0]), b = C(pal[1]), dk = C(pal[2]); this.rad = u => r * (1 - .25 * u + .9 * Math.exp(-Math.pow((u - .93) / .06, 2)));
    for (let i = 0; i <= n; i++) for (let j = 0; j < k; j++) { const q = (i * k + j) * 3, col = a.clone().lerp(dk, .5).lerp(b, ss(.84, .92, i / n)); c.set([col.r, col.g, col.b], q); if (i < n) { const A = i * k + j, B = i * k + (j + 1) % k; ix.push(A, B, A + k, B, B + k, A + k); } }
    this.bl = []; for (let i = 0; i < N; i++) { const u = rnd(i * 1.7 + .3), t = rnd(i * 2.9 + .7) * 6.2832, l = (.030 + .035 * Math.exp(-Math.pow((u - .93) / .07, 2))) * (.7 + .6 * rnd(i + .1)); this.bl.push([u, t, l, (rnd(i + .5) - .5) * .5]); const col = a.clone().lerp(dk, rnd(i + .9) * .35).lerp(b, ss(.82, .90, u) * .9), q = ((n + 1) * k + i * 5); for (let j = 0; j < 5; j++) { const s = [.75, .75, 1, 1, 1.3][j]; c.set([col.r * s, col.g * s, col.b * s], (q + j) * 3); } ix.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q + 2, q + 3, q + 4); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(ix);
    this.mesh = mesh(g, mat ?? paint(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide }), { brush: .0, rim: .55, fur: true })); this.mesh.frustumCulled = false;
  }
  update(ctrl) {
    const cv = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal'), { n, k, p, nn } = this, P = cv.getSpacedPoints(n), T = P.map((q, i) => P[Math.min(i + 1, n)].clone().sub(P[Math.max(i - 1, 0)]).normalize()); let N = V(1, 0, 0), NN = [], BB = [];
    for (let i = 0; i <= n; i++) { N = N.clone().addScaledVector(T[i], -N.dot(T[i])).normalize(); NN.push(N); BB.push(V().crossVectors(T[i], N)); const r = this.rad(i / n); for (let j = 0; j < k; j++) { const a = j / k * 6.2832, q = (i * k + j) * 3, d = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(BB[i], Math.sin(a)); p.set([P[i].x + d.x * r, P[i].y + d.y * r, P[i].z + d.z * r], q); nn.set([d.x, d.y, d.z], q); } }
    const o = (n + 1) * k; this.bl.forEach(([u, t, l, sw], i) => { const f = u * (n - .001), a = Math.floor(f), w = f - a, c = P[a].clone().lerp(P[a + 1], w), d = NN[a].clone().multiplyScalar(Math.cos(t)).addScaledVector(BB[a], Math.sin(t)), tg = T[a].clone().addScaledVector(V().crossVectors(T[a], d), sw).normalize(), sd = V().crossVectors(d, tg).multiplyScalar(.0026), b = c.addScaledVector(d, this.rad(u) * .9), m = b.clone().addScaledVector(tg, l * .5).addScaledVector(d, l * .22), e = b.clone().addScaledVector(tg, l).addScaledVector(d, l * .30); [b.clone().sub(sd), b.clone().add(sd), m.clone().sub(sd), m.clone().add(sd), e].forEach((v, j) => { const q = (o + i * 5 + j) * 3; p[q] = v.x; p[q + 1] = v.y; p[q + 2] = v.z; nn[q] = d.x; nn[q + 1] = d.y; nn[q + 2] = d.z; }); });
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
/** cloth ribbon from a centre line and a width direction */
export class Ribbon {
  constructor(mat, n = 60, m = 8, border = '#e0a63a', col = '#e27a1e') { this.n = n; this.m = m; this.g = new THREE.PlaneGeometry(1, 1, m, n); const c = [], a = C(col), b = C(border); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const e = j === 0 || j === m || i > n - 4; c.push(...(e ? b : a).toArray()); } this.g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); this.mesh = mesh(this.g, mat); this.mesh.frustumCulled = false; }
  update(f) { const p = this.g.attributes.position; let q = 0; for (let i = 0; i <= this.n; i++) for (let j = 0; j <= this.m; j++) { const v = f(i / this.n, j / this.m * 2 - 1); p.setXYZ(q++, v.x, v.y, v.z); } p.needsUpdate = true; this.g.computeVertexNormals(); }
}

export function makeHanuman(model) {
  const h = new Character(model), m = mats(); const vc = (o, p) => paint(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...o }), { sqrtColor: true, ...p });
  const furM = vc({ side: THREE.DoubleSide, roughness: .8 }, { brush: .10, scale: 16, rim: .55, sub: .22, subColor: '#ff8a3c', fur: true });
  h.skin('body', vc({}, { brush: .14, scale: 14, sub: .2 })); h.skin('bodyFur', furM); h.skin('dhoti', vc({ roughness: .62 }, { brush: .16, scale: 11, sub: .3, subColor: '#ff3020' }));
  h.buildHands(vc({ roughness: .7 }, { brush: .08, scale: 30, sub: .35 }));
  const H = h.headGroup(), headM = mesh(model.g.head, vc({ roughness: .58 }, { brush: .07, scale: 5, rim: .55, sub: .22, stretch: [1, 1, 1] })); H.add(headM, mesh(model.g.headFur, furM));
  h.face = face(H, { eye: [.325, .105, .575], eyeR: .205, splay: .14, lid: '#c58a6c', iris: ['#ffd27a', '#c9771d', '#5e2a08'], brow: [.325, .385, .770], browC: '#5c2a0c', browL: .085, browH: .70, browN: 240, browTilt: -.03, tiltEye: .035 });
  // tilak: U with a flame in the middle, laid on the brow
  const rc = new THREE.Raycaster(), onHead = (x, y, off = .012) => { rc.set(V(x, y, 3), V(0, 0, -1)); const hit = rc.intersectObject(new THREE.Mesh(model.g.head, new THREE.MeshBasicMaterial()))[0]; return hit ? hit.point.add(V(0, 0, off)) : V(x, y, .8); };
  const til = new THREE.MeshStandardMaterial({ color: '#f6e9cf', roughness: .7 }), tir = new THREE.MeshStandardMaterial({ color: '#c8281a', roughness: .6, emissive: '#3a0500' });
  const U = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; U.push(onHead(-Math.cos(a) * .085, .40 - Math.sin(a) * .11 + Math.abs(Math.cos(a)) * .0)); } const up = s => [onHead(s * .085, .40), onHead(s * .10, .50), onHead(s * .115, .60)];
  H.add(tube([...up(-1).reverse(), ...U.slice(1, -1), ...up(1)], .017, til), tube([onHead(0, .345), onHead(0, .46), onHead(0, .60)], .024, tir));
  // ---- mukut: lotus-tier crown
  const K = new THREE.Group(); K.position.set(0, .575, -.10); K.rotation.x = -.09; H.add(K); const sc = new THREE.Group(); sc.scale.set(1, 1, 1.06); K.add(sc);
  sc.add(mesh(lathe([[.79, 0], [.85, .01], [.865, .06], [.84, .10], [.835, .22], [.865, .26], [.85, .31], [.79, .33], [.77, .36]]), m.gold(7, .6)));
  sc.add(mesh(lathe([[.77, .34], [.76, .45], [.70, .60], [.60, .74], [.55, .79], [.585, .82], [.57, .87], [.50, .89], [.49, .97], [.42, 1.08], [.34, 1.15], [.365, 1.18], [.35, 1.22], [.27, 1.25], [.25, 1.34], [.17, 1.44], [.10, 1.50], [.13, 1.54], [.11, 1.59], [.05, 1.62], [.085, 1.69], [.05, 1.77], [.0, 1.86]]), m.gold(8, 3)));
  const ringOf = (n, r, y, mk) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, g = new THREE.Group(); g.rotation.y = a; const c = mk(i, a); c.position.set(0, y, r); g.add(c); sc.add(g); } };
  ringOf(14, .82, .26, i => { const p = mesh(petal(.33, .40, .05, .05), m.gold(1, 1, 1.2)); p.material.side = THREE.DoubleSide; p.rotation.x = .08; return p; }); ringOf(12, .55, .80, () => { const p = mesh(petal(.26, .28, .04, .05), m.goldPlain); p.rotation.x = .1; return p; }); ringOf(9, .33, 1.17, () => { const p = mesh(petal(.20, .2, .03, .04), m.goldPlain); p.rotation.x = .1; return p; }); m.goldPlain.side = THREE.DoubleSide;
  ringOf(14, .855, .16, i => mesh(new THREE.SphereGeometry(.052, 18, 12), i % 2 ? m.gem('#0f8f7a') : m.gem('#c4161c'), { s: [1, 1.15, .5] })); sc.add(beads(ringPts(.872, .872, 84).map(p => p.setY(.035)), .019, m.pearl), beads(ringPts(.872, .872, 84).map(p => p.setY(.285)), .017, m.pearl));
  // front crest: big flame leaf with a ruby
  const cr = new THREE.Group(); cr.position.set(0, .20, .885); cr.rotation.x = -.13; K.add(cr); const big = m.gold(1, 1, 2); big.side = THREE.DoubleSide; cr.add(mesh(petal(.56, .86, .09, .0), big)); for (const s of [1, -1]) { const q = mesh(petal(.34, .58, .06), big, { p: [s * .19, .0, -.02], r: [0, 0, -s * .42] }); cr.add(q); const q2 = mesh(petal(.26, .40, .05), big, { p: [s * .32, -.01, -.06], r: [0, s * .3, -s * .74] }); cr.add(q2); }
  cr.add(mesh(new THREE.SphereGeometry(.095, 28, 20), m.gem('#c4161c'), { p: [0, .30, .075], s: [1, 1.35, .6] }), beads(Array.from({ length: 20 }, (_, i) => V(Math.sin(i / 20 * 6.283) * .125, .30 + Math.cos(i / 20 * 6.283) * .165, .07)), .017, m.pearl), mesh(new THREE.SphereGeometry(.04, 16, 12), m.gem('#0f8f7a'), { p: [0, .56, .07], s: [1, 1.5, .6] }));
  // kundal
  h.ear = []; for (const s of [1, -1]) { const g = new THREE.Group(); g.position.set(s * .875, -.20, .02); H.add(g); g.add(mesh(new THREE.TorusGeometry(.10, .026, 12, 32), m.goldPlain, { p: [0, -.10, 0], r: [0, .9 * s, 0] }), mesh(new THREE.SphereGeometry(.055, 16, 12), m.gem('#c4161c'), { p: [0, -.25, 0] }), mesh(new THREE.ConeGeometry(.045, .10, 16), m.goldPlain, { p: [0, -.34, 0], r: [Math.PI, 0, 0] })); h.ear.push(g); }
  // ---- ornaments
  const ng = new THREE.Group(); h.at('chest', ng, [0, 0, 0]); const fr = a => .5 + .5 * Math.cos(a), loop = (n, rx, rz, yf, off) => h.drape(Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832; return V(Math.sin(a) * rx, yf(a), Math.cos(a) * rz - .01); }), off);
  ng.add(tube(loop(40, .115, .11, a => 1.60 - .075 * fr(a), .012), .013, m.gold(14, 1, 1), true, 160));
  const c1 = loop(64, .15, .13, a => 1.60 - .145 * Math.pow(fr(a), 1.2), .013); ng.add(tube(c1, .010, m.goldPlain, true, 200)); const front = c1.filter((p, i) => Math.cos(i / 64 * 6.2832) > .0);
  front.forEach((p, i) => { const a = Math.atan2(p.x, p.z + .01), pt = mesh(petal(.046, .078, .008), big, { p: [p.x, p.y + .002, p.z + .006] }); pt.rotation.set(Math.PI - .32, 0, 0); const g = new THREE.Group(); g.position.copy(pt.position); pt.position.set(0, 0, 0); g.rotation.y = a; g.add(pt); g.add(mesh(new THREE.SphereGeometry(.0085, 12, 10), i % 2 ? m.gem('#c4161c') : m.gem('#0f8f7a'), { p: [0, -.026, .018], s: [1, 1.4, .7] })); ng.add(g); });
  const mala = loop(120, .165, .15, a => 1.60 - .33 * Math.pow(fr(a), 1.7), .012); ng.add(beads(mala, .0085, m.pearl, i => i % 5 === 0 ? 1.35 : 1)); const pd = mala[0]; ng.add(mesh(new THREE.CylinderGeometry(.034, .034, .012, 32).rotateX(Math.PI / 2), m.gold(1, 1, 1.5), { p: [0, pd.y - .035, pd.z + .012] }), mesh(new THREE.SphereGeometry(.017, 18, 14), m.gem('#c4161c'), { p: [0, pd.y - .035, pd.z + .02], s: [1, 1, .6] }));
  const jn = []; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.2832; jn.push(V(Math.sin(a) * .15, 1.335 + .245 * Math.sin(a), Math.cos(a) * .14)); } const jp = h.drape(jn, .007, p => V(p.x * .25, p.y * .8 + 1.335 * .2, -.01), 'body', .26); ng.add(tube(jp, .0034, m.thread, true, 240), tube(jp.map(p => p.clone().add(V(.004, -.008, .0005))), .0034, m.thread, true, 240));
  for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1, d = V(x * .64, -.768, 0), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().negate()); const put = (bone, dist, geo, mat, sc = 1) => { const g = mesh(geo, mat); g.quaternion.copy(q); g.position.copy(d).multiplyScalar(dist); g.scale.setScalar(sc); h.bone[bone + s].add(g); return g; };
    put('arm', .145, lathe([[.078, -.022], [.085, -.018], [.082, -.01], [.083, .01], [.086, .018], [.078, .022]], 48), m.gold(6, .5, 1.5)); const cst = new THREE.Group(); cst.quaternion.copy(q); cst.position.copy(d).multiplyScalar(.145); h.bone['arm' + s].add(cst); const cp = mesh(petal(.07, .10, .012), big, { p: [x * .084, -.01, .012], r: [0, x * 1.25, 0] }); cst.add(cp, mesh(new THREE.SphereGeometry(.013, 14, 10), m.gem('#c4161c'), { p: [x * .098, .02, .016] }));
    put('fore', .222, lathe([[.041, -.030], [.049, -.026], [.045, -.014], [.046, .014], [.049, .026], [.041, .030]], 48), m.gold(5, .6, 1.5)); put('fore', .262, new THREE.TorusGeometry(.040, .0075, 10, 40).rotateX(Math.PI / 2), m.goldPlain); put('fore', .18, new THREE.TorusGeometry(.049, .006, 10, 40).rotateX(Math.PI / 2), m.goldPlain);
    const an = mesh(lathe([[.052, -.02], [.060, -.014], [.057, 0], [.060, .014], [.052, .02]], 48), m.gold(5, .5, 1.5)); an.position.set(0, .065, 0); h.bone['foot' + s].add(an); h.bone['foot' + s].add(beads(ringPts(.061, .061, 18, () => .04), .0075, m.goldPlain)); }
  const bl = new THREE.Group(); h.at('hips', bl, [0, 1.035, 0]); const el = (p, k) => { const g = lathe(p); g.scale(1, 1, k); return g; }; bl.add(mesh(el([[.192, -.03], [.207, -.026], [.203, -.014], [.204, .014], [.207, .026], [.190, .03]], .82), m.gold(10, .5, 2)), mesh(new THREE.CylinderGeometry(.044, .044, .02, 40).rotateX(Math.PI / 2), m.gold(1, 1, 2), { p: [0, 0, .168] }), mesh(new THREE.SphereGeometry(.022, 20, 14), m.gem('#0f8f7a'), { p: [0, 0, .18], s: [1, 1, .55] }), beads(ringPts(.046, .046, 18).map(p => V(p.x, p.z, .176)), .005, m.pearl));
  for (const s of [-1, 0, 1]) { const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18, a = lerp(s * .9 - .45, s * .9 + .45, u); pts.push(V(Math.sin(a) * .213, -.020 - .050 * Math.sin(Math.PI * u), Math.cos(a) * .182)); } bl.add(beads(pts, .0058, m.pearl)); }
  // ---- soft parts, moved every frame
  const sashM = paint(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6 }), { brush: .15, scale: 12, sub: .4, subColor: '#ff8a20' });
  h.patka = new Ribbon(sashM, 34, 12, '#e8b04a', '#d8541a'); h.root.add(h.patka.mesh); h.sash = [new Ribbon(sashM, 70, 8), new Ribbon(sashM, 70, 8)]; h.sash.forEach(s => h.root.add(s.mesh)); h.collar = new Ribbon(sashM, 60, 8); h.root.add(h.collar.mesh);
  h.tail = new Tail(); h.root.add(h.tail.mesh);
  /** wind: root-space vector pushing the cloth; tailC: control points (root space) or null */
  h.soft = (t, { wind = V(.1, 0, -.25), tail, flut = 1, patkaFly = 0 } = {}) => {
    const hp = h.rp('hips'), hq = h.rq('hips'), cq = h.rq('chest'), cp = h.rp('chest'), L = (q, p, v) => v.clone().applyQuaternion(q).add(p), dn = V(0, -1, 0);
    h.patka.update((u, w) => { const top = L(hq, hp, V(w * .062 * (1 + u * .5), .01, .172 - .02 * w * w)), dir = dn.clone().addScaledVector(wind, .5 * u).add(V(0, 0, .12).applyQuaternion(hq)).normalize(); const f = Math.sin(t * 2.2 - u * 4 + w) * .018 * u * flut; return top.addScaledVector(dir, u * .46).add(V(Math.sin(w * 9) * .004, 0, .03 * Math.sin(u * 3.0) * (1 - patkaFly) + f + .010 * Math.cos(w * 11))); });
    const path = [V(-.205, 1.50, .125), V(-.225, 1.575, .02), V(-.13, 1.615, -.085), V(0, 1.60, -.115), V(.13, 1.615, -.085), V(.225, 1.575, .02), V(.205, 1.50, .125)].map(p => L(cq, cp, p.sub(h.bind.chest))), cv = new THREE.CatmullRomCurve3(path);
    h.collar.update((u, w) => { const p = cv.getPoint(u), c = L(cq, cp, V(0, .2, -.01)), out = p.clone().sub(c).normalize(), tg = cv.getTangent(u), nrm = V().crossVectors(tg, out).normalize(); return p.addScaledVector(nrm, w * .038).addScaledVector(out, .018 + .008 * Math.cos(w * 7 + u * 10) - .012 * w * w); });
    h.sash.forEach((s, k) => { const sd = k ? 1 : -1, st = path[k ? 6 : 0]; s.update((u, w) => { const sway = Math.sin(t * 1.9 - u * 5.5 + k * 1.3), d = dn.clone().multiplyScalar(1).addScaledVector(wind, 1.0 + .6 * u).normalize(), len = .95, out = V(sd * .22, 0, .16).applyQuaternion(cq), p = st.clone().addScaledVector(d, u * len).addScaledVector(out, Math.sin(Math.min(u * 2.2, 1.57)) * .26).add(V(sway * .05 * u * flut, 0, Math.cos(t * 2.3 - u * 6 + k) * .05 * u * flut)); const wd = V(1, 0, 0).applyQuaternion(cq).addScaledVector(d, -.2).normalize(); return p.addScaledVector(wd, w * (.036 + .035 * u)).add(V(0, 0, .010 * Math.cos(w * 8 + u * 7))); }); });
    const tb = L(hq, hp, V(0, .0, -.15)), B = d => d.clone().applyQuaternion(hq); const c = tail || [B(V(0, .02, -.18)), B(V(.03, -.10, -.42)), B(V(.10 + .05 * Math.sin(t * 1.1), .05, -.66)), B(V(.20 + .08 * Math.sin(t * 1.1 - .6), .42, -.72)), B(V(.24 + .10 * Math.sin(t * 1.1 - 1.2), .78, -.58)), B(V(.16 + .12 * Math.sin(t * 1.1 - 1.8), 1.0, -.62)), B(V(.12 + .12 * Math.sin(t * 1.1 - 2.2), 1.02, -.80))];
    h.tail.update([tb.clone().add(B(V(0, .0, .06))), ...c.map(v => v.clone().add(tb))]); h.ear.forEach((e, i) => e.rotation.z = .06 * Math.sin(t * 2 + i));
  };
  return h;
}
/** relaxed stand; breathing included */
export function stand(h, t, o = {}) {
  h.reset(); const b = Math.sin(t * 1.5); h.e('spine', -.02, 0, 0).e('chest', .01 * b - .02, 0, 0).e('head', .02, 0, 0); h.bone.chest.scale?.set(1, 1, 1);
  for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; h.leg(s, V(x * .17, .09, x * .02), { foot: V(x * .25, 0, 1) }); h.arm(s, V(x * .40, .98 + .004 * b, .09), { pole: V(x * .7, -.2, -.7), fingers: V(x * .08, -1, .18), palm: V(-x, -.05, 0) }); }
}

/** Maharishi Valmiki */
export function makeValmiki(model) {
  const h = new Character(model), m = mats(), vc = (o, p) => paint(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, ...o }), { sqrtColor: true, ...p });
  const hair = vc({ side: THREE.DoubleSide, roughness: .7 }, { brush: .05, rim: .5, fur: true, sub: .1, subColor: '#ffe6c8' });
  h.skin('body', vc({ roughness: .62 }, { brush: .10, scale: 12, sub: .35 })); h.skin('robe', vc({ roughness: .78 }, { brush: .18, scale: 9, sub: .10, rim: .4, subColor: '#ff7a20' })); h.skin('shawl', vc({ roughness: .78 }, { brush: .18, scale: 9, sub: .3, subColor: '#ff7a20' }));
  h.buildHands(vc({ roughness: .62 }, { brush: .07, scale: 30, sub: .35 }));
  const H = h.headGroup(); H.add(mesh(model.g.head, vc({ roughness: .56 }, { brush: .07, scale: 5, rim: .8, sub: .4, stretch: [1, 1, 1] })), mesh(model.g.headHair, hair));
  h.face = face(H, { eye: [.285, .085, .565], eyeR: .175, splay: .12, lid: '#8d5a35', iris: ['#b98546', '#6b3b16', '#2c1406'], brow: [.285, .33, .735], browC: '#efe8dc', browL: .15, browH: 1.15, browN: 220, browTilt: .02, tiltEye: -.02 });
  const til = new THREE.MeshStandardMaterial({ color: '#e9b64a', roughness: .7 }), rc = new THREE.Raycaster(), on = (x, y) => { rc.set(V(x, y, 3), V(0, 0, -1)); const k = rc.intersectObject(new THREE.Mesh(model.g.head, new THREE.MeshBasicMaterial()))[0]; return k ? k.point.add(V(0, 0, .010)) : V(x, y, .8); }; H.add(tube([on(0, .30), on(0, .45), on(0, .62)], .030, til), mesh(new THREE.SphereGeometry(.036, 16, 12), new THREE.MeshStandardMaterial({ color: '#b3201c', roughness: .6 }), { p: on(0, .28).toArray(), s: [1, 1, .4] }));
  const rud = std('#6b2f16', { roughness: .75 }, { brush: .3, scale: 60, bump: .5 }), ng = new THREE.Group(); h.at('chest', ng, [0, 0, 0]); const fr = a => .5 + .5 * Math.cos(a), loop = (n, rx, rz, yf, off) => h.drape(Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832; return V(Math.sin(a) * rx, yf(a), Math.cos(a) * rz - .01); }), off, V(0, 1.37, -.01), 'body', .215);
  ng.add(beads(loop(64, .125, .11, a => 1.535 - .30 * Math.pow(fr(a), 1.6), .026), .0115, rud), beads(loop(50, .115, .10, a => 1.545 - .18 * Math.pow(fr(a), 1.4), .018), .0095, rud));
  for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1, d = V(x * .64, -.768, 0), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d); for (const [b, di, r] of [['arm', .15, .052], ['fore', .215, .034]]) { const g = beads(ringPts(r, r, 15), .0085, rud); g.quaternion.copy(q); g.position.copy(d).multiplyScalar(di); h.bone[b + s].add(g); } }
  const cm = paint(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .75 }), { brush: .18, scale: 9, sub: .35, subColor: '#ff8a20' }); h.end = new Ribbon(cm, 50, 10, '#b3461a', '#d9781f'); h.root.add(h.end.mesh);
  h.soft = (t, { wind = V(.08, 0, -.15), flut = 1 } = {}) => { const cq = h.rq('chest'), cp = h.rp('chest'), L = v => v.clone().sub(h.bind.chest).applyQuaternion(cq).add(cp); h.end.update((u, w) => { const d = V(0, -1, 0).addScaledVector(wind, .8 * u).normalize(), p = L(V(.15, 1.545, -.06)).addScaledVector(d, u * .72).add(V(0, 0, -.085 * Math.sin(Math.min(u * 4, 1.57)))).add(V(Math.sin(t * 1.7 - u * 5) * .03 * u * flut, 0, Math.cos(t * 2 - u * 5) * .035 * u * flut)); return p.add(V(w * (.055 + .03 * u), 0, .014 * Math.cos(w * 9 + u * 5)).applyQuaternion(cq)); }); };
  return h;
}
export function standSage(h, t, o = {}) {
  h.reset(); const b = Math.sin(t * 1.3); h.e('spine', .03, 0, 0).e('chest', .05 + .008 * b, 0, 0).e('neck', .05, 0, 0).e('head', -.04, 0, 0);
  for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; h.leg(s, V(x * .10, .085, x * .03), { foot: V(x * .2, 0, 1) }); h.arm(s, V(x * .30, .93, .08), { pole: V(x * .7, -.2, -.7), fingers: V(0, -1, .2), palm: V(-x, 0, 0) }); }
}
/** palm-leaf book with cloth and string */
export function pothi() { const g = new THREE.Group(), leaf = std('#e3c48a', { roughness: .9 }, { brush: .25, scale: 40 }), m = mats(); for (let i = 0; i < 16; i++) g.add(mesh(new THREE.BoxGeometry(.34, .0022, .062), leaf, { p: [(rnd(i) - .5) * .006, i * .0031, (rnd(i + 5) - .5) * .004] })); const wood = std('#6d2f18', { roughness: .5 }, { brush: .3, scale: 30 }); g.add(mesh(new THREE.BoxGeometry(.35, .008, .07), wood, { p: [0, -.006, 0] }), mesh(new THREE.BoxGeometry(.35, .008, .07), wood, { p: [0, .054, 0] })); for (const x of [-.09, .09]) g.add(mesh(new THREE.BoxGeometry(.006, .072, .075), m.cloth('#b3201c'), { p: [x, .024, 0] })); return g; }
export function staff() { const pts = []; for (let i = 0; i <= 14; i++) pts.push(V(.012 * Math.sin(i * 1.3), i / 14 * 1.72, .010 * Math.cos(i * 1.9))); const g = new THREE.Group(); g.add(tube(pts, .016, std('#6a4020', { roughness: .8 }, { brush: .35, scale: 30, bump: .5 }))); g.add(mesh(new THREE.SphereGeometry(.026, 16, 12), std('#5a3218'), { p: [pts[14].x, 1.73, pts[14].z] })); return g; }
/** gada */
export function gada() { const g = new THREE.Group(), m = mats(); g.add(mesh(lathe([[0, -.02], [.03, -.01], [.02, .03], [.018, .7], [.03, .72], [.022, .75], [.05, .78], [.06, .80], [.11, .86], [.135, .95], [.135, 1.0], [.11, 1.09], [.06, 1.15], [.07, 1.17], [.04, 1.20], [.02, 1.27], [0, 1.30]], 64), m.gold(8, 4))); const r = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; r.push(V(Math.sin(a) * .137, .975, Math.cos(a) * .137)); } g.add(beads(r, .016, m.gem('#c4161c'))); return g; }
