import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, DepthOfFieldEffect, Effect, BlendFunction } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const C = h => new THREE.Color(h);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeO = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeI = t => Math.pow(clamp(t), 3);
export const rnd = i => { let x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
export const tex = (c, o = {}) => { const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (o.repeat) t.repeat.set(...o.repeat); t.anisotropy = 4; return t; };

// ---------- shared GLSL
export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
/** hand-painted look for any lit material: brush variation, cool rim light, optional sqrt-coded vertex colours */
export const RIM = { value: C('#bcd4ff').multiplyScalar(.55) };
export function paint(m, o = {}) {
  const { brush = .16, scale = 9, rim = 1, sqrtColor = false, stretch = [1, .35, 1], sub = 0, subColor = '#ff6a3c', bump = 0, fur = false, film = 0, sss = '#ff5a32', sssK = .4, sway = null } = o;
  m.onBeforeCompile = s => {
    s.uniforms.uRim = RIM; s.uniforms.uSub = { value: C(subColor).multiplyScalar(sub) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvBind=${o.world ? '(modelMatrix*vec4(position,1.)).xyz' : 'position'};`);
    if (sway) { Object.assign(s.uniforms, sway.u); s.vertexShader = s.vertexShader.replace('varying vec3 vBind;', 'varying vec3 vBind;uniform vec3 uDir;uniform vec2 uFl;').replace('#include <skinning_vertex>', `{float l=max(${sway.len},0.),ph=uFl.x*2.3-l*11.+position.x*9.+position.z*5.;vec3 d=l*(uDir+vec3(0.,1.,0.))+vec3(sin(ph),0.,cos(ph*1.13+1.))*l*l*uFl.y*.22;${sway.lim ?? ''}transformed+=d;}
#include <skinning_vertex>`); }
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(!(dot(normal,normal)>.25&&dot(normal,normal)<4.))normal=normalize(vNormal);');
    if (sqrtColor) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb*=vColor.rgb;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vBind;uniform vec3 uRim,uSub;${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 {vec3 q=vBind*vec3(${stretch.map(x => (x * scale).toFixed(3)).join(',')});float b=vn(q)*.6+vn(q*2.7+3.)*.4;diffuseColor.rgb*=1.+${brush.toFixed(3)}*2.*(b-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.93,1.16),smoothstep(.55,.15,b)*${(brush * 2.2).toFixed(3)});}`)
      .replace('#include <opaque_fragment>', `
 {float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float fr=pow(1.-nv,3.2);outgoingLight+=uRim*fr*${rim.toFixed(2)}*(.35+.65*clamp(normal.y*.7+.5,0.,1.))*(.35+diffuseColor.rgb);
 outgoingLight+=uSub*diffuseColor.rgb*pow(1.-nv,1.5);}
 if(!(dot(outgoingLight,vec3(1.))>=0.))outgoingLight=diffuseColor.rgb*.4;
 #include <opaque_fragment>`);
    if (film) { s.uniforms.uSSS = { value: C(sss).multiplyScalar(sssK) }; s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float rawNL = dot( geometryNormal, directLight.direction ); float dotNL = mix( saturate( rawNL ), smoothstep( -.26, .62, rawNL ) * ( .74 + .26 * saturate( rawNL ) ), ' + film.toFixed(2) + ' );')
      .replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = ( vec3( dotNL ) + uSSS * max( smoothstep( -.55, .25, rawNL ) - smoothstep( -.05, .70, rawNL ), 0. ) ) * directLight.color;').replace('reflectedLight.directSpecular += irradiance * specularBRDF', 'reflectedLight.directSpecular += saturate( rawNL ) * directLight.color * min( specularBRDF, vec3( 4. ) )')).replace('uniform vec3 uRim,uSub;', 'uniform vec3 uRim,uSub,uSSS;'); }
    if (fur) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    if (bump) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 {vec3 q=vBind*${(scale * 2.2).toFixed(2)};float e=.08;float n0=fbm(q);vec3 g=vec3(fbm(q+vec3(e,0,0))-n0,fbm(q+vec3(0,e,0))-n0,fbm(q+vec3(0,0,e))-n0)/e;normal=normalize(normal-${bump.toFixed(2)}*(normalMatrixP*g));}`).replace('varying vec3 vBind;uniform', 'varying vec3 vBind;uniform mat3 normalMatrix;\n#define normalMatrixP normalMatrix\nuniform');
  };
  m.customProgramCacheKey = () => JSON.stringify([film, brush, scale, rim, sqrtColor, stretch, sub, bump, fur, !!o.world, sway && [sway.len, sway.lim]]);
  return m;
}
export const std = (color, o = {}, p = {}) => paint(new THREE.MeshStandardMaterial({ color, roughness: .8, ...o }), p);

// ---------- final colour: filmic curve, painterly saturation, vignette, grain, fades
class Grade extends Effect {
  constructor() {
    super('Grade', `uniform vec3 tint,shade,fade;uniform float con,vig,expo,sat,fadeA,gr,seed,flash;
 vec3 curve(vec3 x){x*=expo;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
 void mainImage(const in vec4 i,const in vec2 uv,out vec4 o){vec3 c=curve(max(i.rgb,0.));float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(c,c*c*(3.-2.*c),con);l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=mix(c*shade,c*tint,smoothstep(.05,.75,l));
 vec2 q=(uv-.5)*vec2(1.05,1.);float v=smoothstep(.30,.80,length(q));c*=1.-vig*v;c+=(h(uv*917.)-.5)*gr;c=mix(c,vec3(1.,.96,.88),flash);c=mix(c,fade,fadeA);o=vec4(c,i.a);}`,
      { blendFunction: BlendFunction.NORMAL, uniforms: new Map(Object.entries({ tint: C('#fff6e6'), shade: C('#e6ecff'), fade: C('#000000'), con: .24, vig: .62, expo: 1, sat: 1.12, fadeA: 0, gr: .006, seed: 0, flash: 0 }).map(([k, v]) => [k, new THREE.Uniform(v)])) });
  }
  set(o) { for (const k in o) { const u = this.uniforms.get(k); if (u.value?.isColor) u.value.set(o[k]); else u.value = o[k]; } }
}
export class Stage {
  constructor(W, H) {
    this.W = W; this.H = H;
    const r = this.r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true, stencil: false, depth: false });
    r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
    this.camera = new THREE.PerspectiveCamera(35, W / H, .05, 2000);
    const cp = this.composer = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
    this.rp = new RenderPass(new THREE.Scene(), this.camera); cp.addPass(this.rp);
    this.ao = new N8AOPostPass(this.rp.mainScene ?? new THREE.Scene(), this.camera, W, H); Object.assign(this.ao.configuration, { aoRadius: .35, distanceFalloff: .6, intensity: 2.6, aoSamples: 8, denoiseSamples: 4, denoiseRadius: 10, halfRes: true, gammaCorrection: false }); this.ao.configuration.color = C('#1a1430');
    cp.addPass(this.ao);
    this.dof = new DepthOfFieldEffect(this.camera, { focusDistance: 3, focusRange: 1, bokehScale: 3, resolutionScale: .5 });
    this.bloom = new BloomEffect({ luminanceThreshold: .78, luminanceSmoothing: .55, intensity: .8, mipmapBlur: true, radius: .72 });
    this.grade = new Grade();
    this.dofPass = new EffectPass(this.camera, this.dof); cp.addPass(this.dofPass);
    this.lastPass = new EffectPass(this.camera, this.bloom, this.grade); cp.addPass(this.lastPass);
    this.out = document.createElement('canvas'); this.out.width = W; this.out.height = H; this.ctx = this.out.getContext('2d');
  }
  render(scene, o = {}) {
    const c = this.camera; c.aspect = this.W / this.H; c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.rp.mainScene = scene; this.ao.scene = scene; this.ao.camera = c; this.ao.enabled = o.ao !== false; this.ao.configuration.aoRadius = o.aoR ?? .35; this.ao.configuration.intensity = o.aoI ?? 2.6;
    const f = o.focus; this.dofPass.enabled = !!f;
    if (f) { const m = this.dof.cocMaterial; m.focusDistance = f.d; m.focusRange = f.range ?? f.d * .25; this.dof.bokehScale = f.bokeh ?? 3; }
    this.bloom.intensity = o.bloom ?? .8; this.grade.set({ expo: .92, con: .24, vig: .55, sat: 1.14, fadeA: 0, flash: 0, fade: '#000000', tint: '#fff9f0', shade: '#e4ebff', seed: o.seed ?? 0, ...(o.grade || {}) });
    this.composer.render(1 / 30); this.ctx.drawImage(this.r.domElement, 0, 0);
  }
}
/** image-based light from a painted sky dome */
export function envFrom(r, top, mid, low, sun, sunDir = V(.5, .6, .5), k = 1) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(50, 48, 32);
  s.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: C(top) }, b: { value: C(mid) }, c: { value: C(low) }, s: { value: C(sun) }, d: { value: sunDir.clone().normalize() }, k: { value: k } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 a,b,c,s,d;uniform float k;void main(){vec3 n=normalize(p);vec3 x=n.y>0.?mix(b,a,pow(n.y,.6)):mix(b,c,pow(-n.y,.4));float t=max(dot(n,d),0.);x+=s*(pow(t,60.)*14.+pow(t,8.)*.9);gl_FragColor=vec4(x*k,1.);}' })));
  const pm = new THREE.PMREMGenerator(r), t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
}
export async function loadModel(name, dir = 'build/models') {
  const [h, b] = await Promise.all([fetch(`${dir}/${name}.json`).then(r => r.json()), fetch(`${dir}/${name}.bin`).then(r => r.arrayBuffer())]);
  const T = { float32: Float32Array, uint32: Uint32Array, uint8: Uint8Array, uint16: Uint16Array, int16: Int16Array }, out = {};
  for (const [k, m] of Object.entries(h.meshes)) {
    const a = key => m[key] && new T[m[key][2]](b, m[key][0], m[key][1]), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a('v'), 3)); if (m.uv) g.setAttribute('uv', new THREE.BufferAttribute(a('uv'), 2));
    if (m.c) { const c3 = new THREE.BufferAttribute(new Uint16Array(m.c[1] / 4 * 3), 3, true), src = a('c'); for (let i = 0; i < m.c[1] / 4; i++) { c3.array[i * 3] = src[i * 4]; c3.array[i * 3 + 1] = src[i * 4 + 1]; c3.array[i * 3 + 2] = src[i * 4 + 2]; } g.setAttribute('color', c3); }
    const n3 = new Float32Array(m.n[1] / 4 * 3), sn = a('n'); for (let i = 0; i < m.n[1] / 4; i++) { n3[i * 3] = sn[i * 4] / 32767; n3[i * 3 + 1] = sn[i * 4 + 1] / 32767; n3[i * 3 + 2] = sn[i * 4 + 2] / 32767; } g.setAttribute('normal', new THREE.BufferAttribute(n3, 3));
    if (m.si) { g.setAttribute('skinIndex', new THREE.BufferAttribute(a('si'), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(a('sw'), 4, true)); }
    if (m.m) { const un = (q, sc) => [0, 3].map(o => { const s = a(q), n = s.length / 6, f = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) f[i * 3 + j] = s[i * 6 + o + j] / 32767 * sc; return new THREE.BufferAttribute(f, 3); }); g.morphAttributes.position = un('m', .05); if (m.mn) g.morphAttributes.normal = un('mn', 2); g.morphTargetsRelative = true; }
    g.setIndex(new THREE.BufferAttribute(a('t'), 1)); g.computeBoundingSphere(); out[k] = g;
  }
  return { ...h, g: out };
}
