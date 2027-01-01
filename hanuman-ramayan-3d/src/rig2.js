// Film characters v2: MakeHuman anatomy (CC0), full finger and face rig, procedural wet eyes, painted skin, strand hair.
import { THREE, V, C, paint, rnd, clamp, lerp, ss } from './core.js';
import { Character, Tail, Ribbon, mesh, beads, mats } from './rig.js'; import * as J from './jewel.js';
const Q = () => new THREE.Quaternion(), M4 = () => new THREE.Matrix4(), AX = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) };
const basis = (x, n) => { const X = x.clone().normalize(), N = n.clone().addScaledVector(X, -n.dot(X)).normalize(); return Q().setFromRotationMatrix(M4().makeBasis(X, N, V().crossVectors(X, N))); };
const TL = new THREE.TextureLoader(); export const loadTex = (u, srgb, an = 8) => TL.loadAsync(u).then(t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = an; t.generateMipmaps = true; return t; });
/** wet eye: sclera, limbal ring, fibres, refraction-like parallax, lid shadow, fixed catch lights */
function eyeMat(o) {
  const u = { look: { value: V(0, 0, 1) }, cI: { value: C(o.iris[0]) }, cO: { value: C(o.iris[1]) }, cR: { value: C(o.iris[2]) }, key: { value: V(-.24, .27, .93).normalize() }, lid: { value: .40 }, irR: { value: o.irisR ?? .50 }, pu: { value: o.pupil ?? .36 } }, m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .22, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .4 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vE;uniform vec3 look,cI,cO,cR,key;uniform float lid,irR,pu;float eh(float x){return fract(sin(x*91.7)*43758.5);}float en(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(eh(i),eh(i+1.),f);}`)
      .replace('#include <color_fragment>', `vec3 p=normalize(vE),L=normalize(look),U=normalize(cross(vec3(1.,0.,0.),L)),R=cross(L,U);float cd=dot(p,L),th=acos(clamp(cd,-1.,1.)),an=atan(dot(p,-U),dot(p,R));
 float r=th/irR,fib=en(an*17.)*.5+en(an*41.+r*3.)*.5;vec3 sc=mix(vec3(.84,.79,.73),vec3(.66,.42,.34),smoothstep(.62,1.25,abs(p.x)*1.2));sc*=1.-.18*smoothstep(.62,.9,en(p.x*30.+en(p.y*22.)*6.)*smoothstep(.35,.8,abs(p.x)));
 vec3 ir=mix(cI,cO,smoothstep(.34,.80,r+.18*(fib-.5)));ir*=.62+.75*fib;ir*=.72+.62*smoothstep(.5,-.8,dot(p-L,U)/.5);ir=mix(ir,cR,smoothstep(.78,.97,r));vec3 c=mix(ir,sc,smoothstep(.96,1.05,r));c=mix(vec3(.006,.004,.004),c,smoothstep(pu-.04,pu+.04,r));
 float sh=smoothstep(lid+.10,lid-.42,p.y);c*=.30+.70*sh;c*=.62+.38*smoothstep(1.05,.55,abs(p.x)*1.15);diffuseColor.rgb=c;`)
      .replace('#include <opaque_fragment>', `float g1=smoothstep(.9935,.9970,dot(p,key)),g2=smoothstep(.975,.9965,dot(p,normalize(vec3(-key.x*.7,-key.y*.75,key.z))));outgoingLight+=vec3(1.,.97,.9)*g1*1.5*smoothstep(1.2,.95,r)+cI*g2*.55*smoothstep(1.,.8,r)*smoothstep(.36,.5,r);
#include <opaque_fragment>`); }; m.u = u; m.customProgramCacheKey = () => 'eye3'; return m;
}
const same = c => [c, c, c, c], POSE = {
  flat: { splay: [.015, 0, -.02, -.05], curl: [[.02, .03, .02], [.01, .02, .02], [.02, .03, .02], [.03, .04, .03]], thumb: [[.80, .10, .58], [.93, .02, .36], [.98, .0, .20]] },
  open: { splay: [.13, .01, -.11, -.26], curl: [[.10, .14, .08], [.10, .16, .09], [.13, .18, .10], [.18, .20, .12]], thumb: [[.58, .25, .78], [.66, .22, .72], [.74, .18, .64]] },
  relax: { splay: [.06, .0, -.06, -.13], curl: [[.22, .36, .20], [.30, .44, .25], [.37, .52, .30], [.44, .56, .33]], thumb: [[.66, .46, .60], [.82, .44, .36], [.90, .40, .16]] },
  cup: { splay: [.05, 0, -.05, -.12], curl: same([.35, .42, .25]), thumb: [[.60, .55, .58], [.78, .55, .30], [.86, .50, .05]] },
  grip: { splay: [.02, 0, -.02, -.05], curl: [[1.12, 1.45, .80], [1.20, 1.50, .85], [1.24, 1.50, .85], [1.28, 1.46, .85]], thumb: [[.62, .66, .42], [.52, .82, -.22], [.18, .70, -.68]] },
  point: { splay: [.0, 0, -.02, -.05], curl: [[.10, .16, .10], [1.22, 1.52, .9], [1.28, 1.54, .9], [1.32, 1.50, .9]], thumb: [[.62, .66, .42], [.56, .80, -.20], [.28, .74, -.60]] },
};
export class Human extends Character {
  constructor(model, tx) {
    super(model); const b = this.bind; this.frames = {};
    for (const s of ['L', 'R']) { const f = (a, b_, c, hint) => { const D = b[c].clone().sub(b[a]).normalize(), P = hint ?? b[b_].clone().sub(b[a]); P.addScaledVector(D, -P.dot(D)).normalize(); return V().crossVectors(P, D).multiplyScalar(-1); }; this.frames['arm' + s] = f('arm' + s, 'fore' + s, 'hand' + s); this.frames['leg' + s] = f('leg' + s, 'shin' + s, 'foot' + s, V(0, 0, 1)); }
    this.tx = tx; this.curl = { L: null, R: null };
  }
  arm(s, T, { pole = V(s === 'L' ? .6 : -.6, -.6, -.6), fingers, palm, clav = [0, 0] } = {}) { const x = s === 'L' ? 1 : -1; this.e(`clav${s}`, 0, x * clav[1], x * clav[0]); this.limb(`arm${s}`, `fore${s}`, `hand${s}`, T, pole, this.frames['arm' + s]); this.hand(s, fingers, palm); }
  hand(s, fingers, palm) { const H = this.m.hand[s], b = this.bone['hand' + s], t = this.bone['foreT' + s]; if (!fingers) { b.quaternion.identity(); t.quaternion.identity(); return; } this.setR(`hand${s}`, basis(fingers, palm).multiply(basis(V(...H.d), V(...H.n)).invert()));
    const ax = this.bind['hand' + s].clone().sub(this.bind['fore' + s]).normalize(), q = b.quaternion, d = ax.x * q.x + ax.y * q.y + ax.z * q.z; let a = 2 * Math.atan2(d, q.w); if (a > Math.PI) a -= 6.2832; if (a < -Math.PI) a += 6.2832; t.quaternion.setFromAxisAngle(ax, a * .55); }
  leg(s, T, { pole = V(0, 0, 1), foot = V(0, 0, 1), up = V(0, 1, 0) } = {}) { this.limb(`leg${s}`, `shin${s}`, `foot${s}`, T, pole, this.frames['leg' + s]); this.setR(`foot${s}`, basis(foot, up).multiply(basis(V(0, 0, 1), V(0, 1, 0)).invert())); }
  /** every finger joint is aimed in the frame of the hand (d = fingers, n = palm, a = thumb side), so the shape is the same whatever the bind pose was */
  handPose(s, k) {
    const P = POSE[k] ?? POSE.relax, H = this.m.hand[s], d = V(...H.d).normalize(), n = V(...H.n).addScaledVector(d, -d.dot(V(...H.n))).normalize(), b = this.bind, a = b['f21' + s].clone().sub(b['f51' + s]); a.addScaledVector(d, -a.dot(d)).addScaledVector(n, -a.dot(n)).normalize(); const mix = ([x, y, z]) => V().addScaledVector(d, x).addScaledVector(n, y).addScaledVector(a, z).normalize();
    for (let f = 1; f <= 5; f++) { let prev = Q(); const J = [b[`f${f}1${s}`], b[`f${f}2${s}`], b[`f${f}3${s}`], V(...this.m.tips[f + s])], sp = f > 1 ? P.splay[f - 2] : 0, F = V().addScaledVector(d, Math.cos(sp)).addScaledVector(a, Math.sin(sp)), ax = V().crossVectors(F, n).normalize(); let cum = 0;
      for (let j = 0; j < 3; j++) { const seg = J[j + 1].clone().sub(J[j]).normalize(), q = Q(); if (f === 1) q.setFromUnitVectors(seg, mix(P.thumb[j])); else { cum += P.curl[f - 2][j]; q.setFromUnitVectors(seg, F).premultiply(Q().setFromAxisAngle(ax, cum)); } this.bone[`f${f}${j + 1}${s}`].quaternion.copy(prev.clone().invert().multiply(q)); prev = q; } }
  }
  eyes(o) {
    const E = this.m.lm.eye, r = this.m.lm.eyeR, em = [], hb = this.bind.head; for (const x of [1, -1]) { const m = eyeMat(o), e = mesh(new THREE.SphereGeometry(r * .984, 48, 32), m); e.castShadow = false; e.position.set(x * E[0], E[1], E[2]).sub(hb); this.bone.head.add(e); em.push([m, x, e]); }
    const g = V(...E), T = {}; for (const n of ['browL', 'browR', 'cheekL', 'cheekR', 'lipUL', 'lipUR', 'lipDL', 'lipDR', 'risL', 'risR']) T[n] = this.bone[n].position.clone(); const k = this.m.lm.iod / .064; this.faceState = {};
    /** open 0..1 (.74 = at rest), look [x,y] rad, lift brow, tilt + = tender / - = stern, squint, smile, jaw */
    this.face = { set: ({ open = .74, look = [0, 0], lift = 0, tilt = 0, squint = 0, smile = o.smile ?? 0, jaw = 0, grief } = {}) => {
      const cl = open < .74 ? 1 - open / .74 : -(open - .74) / .26 * .30, ly = look[1], shut = o.seal ? ((q) => q * q * (3 - 2 * q))(clamp((cl - .5) / .45)) : 0;      // large eyes: the last part of a blink seals both lids
      for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1, B = this.bone; B['lidU' + s].quaternion.setFromAxisAngle(AX.x, Math.max(cl * o.close + shut * .24, -.14) + ly * .32 * (1 - shut) + squint * .07); B['lidD' + s].quaternion.setFromAxisAngle(AX.x, -Math.max(cl, 0) * .06 - shut * .17 - squint * .14 - smile * .07 + ly * .12);
        const mv = (n, dx, dy, dz) => B[n + s].position.copy(T[n + s]).add(V(x * dx, dy, dz).multiplyScalar(.001 * k)); mv('brow', -Math.max(-tilt, 0) * 1.5, lift * 4.5 - Math.max(-tilt, 0) * 1.6, 0); B['brow' + s].quaternion.setFromAxisAngle(AX.z, -x * tilt * .16);
        mv('lipD', 0, (o.shut ?? 1.2) * (o.seal ? .62 + .22 * clamp(smile, 0, 1.2) : clamp(smile, 0, 1.2)) * clamp(1 - jaw * 4), 0); }
      for (const M of this.skinned) if (M.morphTargetInfluences) { M.morphTargetInfluences[0] = clamp(smile, -.3, 1.2) * .9; M.morphTargetInfluences[1] = clamp(grief ?? Math.max(tilt, 0) * .8, 0, 1.2); }
      this.bone.jaw.quaternion.setFromAxisAngle(AX.x, jaw * .22); em.forEach(([m, , e]) => { e?.scale.setScalar(1 - .07 * shut); m.u.look.value.set(Math.sin(look[0]) * Math.cos(ly), -Math.sin(ly), Math.cos(look[0]) * Math.cos(ly)); m.u.lid.value = lerp(.40, .0, clamp(cl)); }); } }; this.face.set({});
  }
  at(bone, obj, p, r) { const w = V(...p).sub(this.bind[bone]); obj.position.copy(w); if (r) obj.rotation.set(...r); this.bone[bone].add(obj); return obj; }
}
const skin = (t, k, o = {}, p = {}) => paint(new THREE.MeshStandardMaterial({ map: t[k], bumpMap: t[k + 'D'], bumpScale: o.bump ?? 1.2, roughnessMap: t[k + 'D'], roughness: o.rough ?? 1, metalness: 0, envMapIntensity: .9 }), { brush: .05, scale: 16, rim: .45, film: 1, sss: '#ff7a50', sssK: .17, ...p });
const hairM = (o = {}, p = {}) => paint(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .7, envMapIntensity: .8, ...o }), { sqrtColor: true, brush: .05, rim: .35, fur: true, film: 1, sss: '#ffb070', sssK: .2, ...p });
const wetM = () => paint(new THREE.MeshPhysicalMaterial({ color: '#a8695a', roughness: .42, clearcoat: .15, clearcoatRoughness: .2, side: THREE.DoubleSide, envMapIntensity: .25 }), { brush: .04, rim: 0, film: 1, sss: '#ff7a60', sssK: .25 });
const toothM = () => paint(new THREE.MeshStandardMaterial({ color: '#d9cdb6', roughness: .35 }), { brush: .05, film: 1, sss: '#ffb090', sssK: .2 }); const lashM = () => paint(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .3, side: THREE.DoubleSide }), { sqrtColor: true, brush: 0, rim: .1, fur: true, film: 1, sssK: .1 }), nailM = () => paint(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, clearcoat: .5, clearcoatRoughness: .25, side: THREE.DoubleSide, envMapIntensity: .8 }), { sqrtColor: true, brush: .03, rim: .2, film: 1, sss: '#ff8a60', sssK: .15 });
/** skinned costume parts made by sculpt/costume.py */
function dress(h, c, M) { const keep = h.m; for (const k in c.g) { const m = M[k]; if (!m) { console.warn('no material', k); continue; } h.m = { ...keep, g: c.g }; h.skin(k, m); } h.m = keep; h.crown = c.crown; }
/** cloth and hair that hang by gravity and wind from one bone: len = GLSL length below the fixed line, lim = where the body stops it */
const hang = (bone, len, lim) => ({ bone, len, lim, u: { uDir: { value: V(0, -1, 0) }, uFl: { value: new THREE.Vector2(0, 0) } } });
const blow = (h, S, t, wind, flut) => S.forEach(([s, k]) => { const q = h.rq(s.bone).invert(); s.u.uDir.value.copy(wind).multiplyScalar(k).add(V(0, -1, 0)).normalize().applyQuaternion(q); s.u.uFl.value.set(t, flut); });
/** tear: a wet line and a drop that follow the real surface of the cheek */
function tear(h) {
  const g = h.m.g.head, p = g.attributes.position.array, ix = g.index.array, E = h.m.lm.eye, k = h.m.lm.iod / .064, hit = (x, y) => { let z = -9; for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3; if (Math.min(p[a + 2], p[b + 2], p[c + 2]) < E[2] - .05) continue; const d = (p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1]); if (!d) continue; const u = ((x - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (y - p[a + 1])) / d, v = ((p[b] - p[a]) * (y - p[a + 1]) - (x - p[a]) * (p[b + 1] - p[a + 1])) / d; if (u < 0 || v < 0 || u + v > 1) continue; z = Math.max(z, p[a + 2] + u * (p[b + 2] - p[a + 2]) + v * (p[c + 2] - p[a + 2])); } return z; };
  const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = E[0] + (.002 + .006 * Math.sin(u * 2.4)) * k, y = E[1] - (.0098 + .040 * u) * k; P.push(V(x, y, hit(x, y) + .0004).sub(h.bind.head)); } const cv = new THREE.CatmullRomCurve3(P), wet = new THREE.MeshPhysicalMaterial({ color: '#f4efe8', roughness: .06, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .16, envMapIntensity: 3, depthWrite: false }), dr = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), wet.clone()), G = new THREE.Group(); dr.material.opacity = .30; G.add(dr); let line = null; G.visible = false; h.bone.head.add(G);
  return u => { G.visible = u > 0; if (line) { G.remove(line); line.geometry.dispose(); line = null; } if (u <= 0) return; const e = Math.max(u, .03), Q = []; for (let i = 0; i <= 24; i++) Q.push(cv.getPoint(e * i / 24)); line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 30, .00085 * k, 8), wet); G.add(line); const q = cv.getPoint(e), s = .0019 * k * (.7 + .3 * ss(0, .25, u)); dr.position.copy(q); dr.scale.set(s, s * 1.5, s * .8); };
}
export async function loadSkin(name) { const k = {}; await Promise.all(['head', 'body', 'hand'].flatMap(p => [loadTex(`build/models2/${name}_${p}.jpg`, true).then(t => k[p] = t), loadTex(`build/models2/${name}_${p}_d.jpg`, false).then(t => k[p + 'D'] = t)])); return k; }
export function makeHanuman2(model, tx, cos) {
  const h = new Human(model, tx); h.skin('body', skin(tx, 'body', { bump: .7 }, { sssK: .24 })); h.skin('hands', skin(tx, 'hand', { bump: .8 }, { sssK: .26 })); h.skin('lash', lashM()); h.skin('wet', wetM()); h.skin('teeth', toothM(), false); h.skin('head', skin(tx, 'head', { bump: .6, rough: 1.15 }, { sssK: .24 })); h.skin('mouth', new THREE.MeshStandardMaterial({ color: '#4a1a16', roughness: .9, envMapIntensity: .12 }));
  const nk = model.lm.eye[1] - .070, S = { patka: hang('hips', '1.105-position.y', 'd.z=max(d.z,-.012*step(.001,l));'), ends: hang('hips', '1.060-position.y', 'd.x=max(d.x,-.10*l);'), mane: hang('head', `${nk.toFixed(4)}-position.y`, 'd.z=min(d.z,.02*l);') };
  for (const k of ['bodyFur', 'headFur', 'mane', 'hair']) h.skin(k, hairM({}, k === 'mane' ? { sway: S.mane, rim: .10, sssK: .04 } : {}), k === 'mane'); { const q = h.m.lm.iod / .064, M = h.m.lm.mouth; h.at('head', mesh(new THREE.SphereGeometry(1, 32, 20).scale(.021 * q, .007 * q, .012 * q), new THREE.MeshBasicMaterial({ color: '#1a0705' })), [M[0], M[1], M[2] - .030 * q]); } h.eyes({ iris: ['#c9802e', '#7a3f12', '#2a1208'], irisR: .60, pupil: .50, close: .60, smile: .30, shut: 3.0, seal: true });
  dress(h, cos, { dhoti: J.fabric({ w: .24, h: .84, color: '#5e2226', gold: '#b98a48', gold2: '#dcb878', bands: [[.0, .060]], band: '#4c1014', buti: { n: 4, from: .13, dy: .052, s: .017 }, sss: '#ff4a38' }), sashH: J.fabric({ w: .24, h: .42, color: '#1f4650', gold: '#b98a48', gold2: '#dcb878', seed: '#7a1a20', bands: [[.0, .042]], band: '#15323c', sss: '#3aa0a0' }), ends: J.fabric({ w: .24, h: .42, color: '#1f4650', gold: '#b98a48', gold2: '#dcb878', seed: '#7a1a20', bands: [[.0, .042]], band: '#15323c', sss: '#3aa0a0', sway: S.ends }), patka: J.fabric({ w: .17, h: .54, color: '#9a5a1e', gold: '#c99a52', gold2: '#ecca88', seed: '#7a1a20', side: .020, bands: [[.0, .070], [.082, .096]], band: '#6a1c20', buti: { n: 3, from: .15, dy: .050, s: .024 }, sss: '#ff8a30', sway: S.patka }), goldCollar: J.gold('collar', 1, 1, 3), goldBand: J.gold('scroll', 1, 1, 3), goldLeaf: J.gold('leaf', 1, 1, 2.6), goldDisc: J.gold('disc', 1, 1, 3), goldPlain: J.gold('plain'), pearl: J.pearlM(), gemR: J.gem(J.RUBY), gemG: J.gem(J.EMER), nail: nailM(), thread: paint(new THREE.MeshStandardMaterial({ color: '#e9dcc2', roughness: .9 }), { brush: .05, film: 1, sssK: .1 }) });
  const k = cos.crown, K = J.mukut(k); K.rotation.x = -.16; h.at('head', K, [0, k.y - .004, k.z - .004]); h.ear = []; for (const s of [1, -1]) { const e = J.kundal(); h.at('head', e, [s * (k.ear[0] + .002), k.ear[1] + .008, k.ear[2] - .004]); h.ear.push(e); }
  h.tail = new Tail(1.55, .026, ['#875a39', '#cbbda4', '#4b2f1e'], 11000, hairM({}, { sqrtColor: false })); h.root.add(h.tail.mesh);
  h.soft = (t, { wind = V(.1, 0, -.25), tail, flut = 1, patkaFly = 0, sweep = 1 } = {}) => {
    const hp = h.rp('hips'), hq = h.rq('hips'), B = (x, y, z) => V(x, y, z).applyQuaternion(hq), tb = hp.clone().add(B(0, -.045, -.135)), s = Math.sin; blow(h, [[S.patka, .35 + .5 * patkaFly], [S.ends, .5], [S.mane, .9]], t, wind, flut);
    const c = tail ?? [B(0, -.01, -.16), B(.03, -.13, -.40), B(.10 + .05 * s(t * 1.1), .0, -.66), B(.20 + .08 * s(t * 1.1 - .6), .40, -.74), B(.25 + .10 * s(t * 1.1 - 1.2), .80, -.60), B(.17 + .12 * s(t * 1.1 - 1.8), 1.06, -.64), B(.12 + .12 * s(t * 1.1 - 2.2), 1.06, -.84)]; if (!tail && sweep !== 1) c.forEach((v, i) => { if (i > 1) v.add(B((sweep - 1) * .25, 0, 0)); }); h.tail.update([tb.clone().add(B(0, .01, .07)), ...c.map(v => v.clone().add(tb))]); h.ear.forEach((e, i) => e.rotation.z = .06 * s(t * 2 + i)); };
  return h;
}
export function makeValmiki2(model, tx, cos) {
  const h = new Human(model, tx); h.skin('body', skin(tx, 'body', { bump: 1.4 })); h.skin('hands', skin(tx, 'hand', { bump: 1.6 }, { sssK: .22 })); h.skin('lash', lashM()); h.skin('wet', wetM()); h.skin('teeth', toothM(), false); h.skin('head', skin(tx, 'head', { bump: 1.5 })); h.skin('mouth', new THREE.MeshStandardMaterial({ color: '#4a1a16', roughness: .9, envMapIntensity: .12 }));
  const S = { beard: hang('head', `step(${(model.lm.eye[2] - .07).toFixed(4)},position.z)*(${(model.lm.mouth[1] - .055).toFixed(4)}-position.y)`, 'd.z=max(d.z,.0);') }; h.skin('hair', hairM({ roughness: .62 }, { sss: '#ffe0c0', sssK: .16, sway: S.beard }), true); h.eyes({ iris: ['#8a5a2a', '#4a2810', '#150904'], close: .50, smile: .12 }); const wood = paint(new THREE.MeshStandardMaterial({ color: '#4f2413', roughness: .72 }), { brush: .35, scale: 160, bump: .6, film: 1, sssK: .15 });
  const saf = o => J.fabric({ w: .30, h: 1.0, color: '#99602f', grain: .35, gold: '#8c2a18', gold2: '#c9552a', seed: '#6d1a14', bump: 1, sss: '#ff7a20', ...o }); dress(h, cos, { dhoti: saf({ bands: [[.0, .050]], band: '#96461a' }), shawl: saf({ h: .32, w: .30, color: '#a06636', bands: [[.0, .030], [.290, .32]], band: '#98461b' }), nail: nailM(), bead: wood, sash: paint(new THREE.MeshStandardMaterial({ color: '#93401a', roughness: .85 }), { brush: .22, scale: 30, film: 1, sssK: .2 }) }); h.soft = (t, { wind = V(.08, 0, -.15), flut = 1 } = {}) => blow(h, [[S.beard, .45]], t, wind, flut * .6); h.tear = tear(h); return h;
}

// ---------------------------------------------------------------- rest poses (root space)
export function stand(h, t) {
  h.reset(); const b = Math.sin(t * 1.5); h.e('spine', -.02, 0, 0).e('chest', .01 * b - .02, 0, 0).e('head', .02, 0, 0);
  for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; h.leg(s, V(x * .17, .084, x * .02), { foot: V(x * .25, 0, 1) }); h.arm(s, V(x * .345, 1.035 + .004 * b, .085), { pole: V(x * .42, -.1, -.9), fingers: V(x * .03, -1, .16), palm: V(-x, -.03, -.18) }); h.handPose(s, 'relax'); }
}
export function standSage(h, t) {
  h.reset(); const b = Math.sin(t * 1.3); h.e('spine', .03, 0, 0).e('chest', .05 + .008 * b, 0, 0).e('neck', .05, 0, 0).e('head', -.04, 0, 0);
  for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; h.leg(s, V(x * .11, .070, x * .03), { foot: V(x * .2, 0, 1) }); h.arm(s, V(x * .28, .94, .09), { pole: V(x * .7, -.2, -.7), fingers: V(0, -1, .2), palm: V(-x, 0, .1) }); h.handPose(s, 'relax'); }
}
/** wrist -> tip of the pointing finger for a hand that looks along F with its palm towards N */
export function fingerTip(h, s, F, N) {
  const H = h.m.hand[s], keep = {}; for (let f = 1; f <= 5; f++) for (let j = 1; j <= 3; j++) keep[`f${f}${j}${s}`] = h.bone[`f${f}${j}${s}`].quaternion.clone(); h.handPose(s, 'point'); const p = V(), q = Q(), b = n => h.bone[n + s];
  for (const n of ['f21', 'f22', 'f23']) { p.add(b(n).position.clone().applyQuaternion(q)); q.multiply(b(n).quaternion); } p.add(V(...h.m.tips['2' + s]).sub(h.bind['f23' + s]).applyQuaternion(q)).addScaledVector(F.clone().normalize().applyQuaternion(Q()), 0); for (const n in keep) h.bone[n].quaternion.copy(keep[n]); return p.applyQuaternion(basis(F, N).multiply(basis(V(...H.d), V(...H.n)).invert()));
}
