"""python sculpt/build.py hanuman|valmiki <outdir>
MakeHuman anatomy -> subdivided skin with a full face/finger rig, painted textures, short fur and long hair strands."""
import sys, os, time, json, numpy as np, scipy.sparse as sp
from scipy.ndimage import distance_transform_edt
from PIL import Image
import mh, people; from sdf import F, hexc, vnoise, save
WHO, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); T0 = time.time(); HAN = WHO == 'hanuman'; DR = 2 if '--draft' in sys.argv else 1
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); nrm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)
say = lambda *a: print(f'[{WHO} {time.time() - T0:5.1f}s]', *a, flush=True)
h = getattr(people, WHO)(); B, MW = mh.rig(h); dz = -.5 * (B['foot.L'][0][2] + B['upperleg01.L'][0][2]); h.v[:, 2] += dz; B, MW = mh.rig(h); K = people.marks(h); EYE, MO = K['eye'], K['mouth']; I_ = K['iod'] / .064
# ------------------------------------------------ bones (own names) <- MakeHuman bones
m2 = {'root': 'hips', 'pelvis.L': 'hips', 'pelvis.R': 'hips', 'spine05': 'hips', 'spine04': 'spine', 'spine03': 'spine', 'spine02': 'chest', 'spine01': 'chest', 'breast.L': 'chest', 'breast.R': 'chest', 'neck01': 'neck', 'neck02': 'neck', 'neck03': 'neck', 'head': 'head', 'jaw': 'jaw', 'special04': 'jaw', 'oris01': 'jaw', 'oris02': 'jaw', 'oris05': 'head', 'oris06': 'head'}
bones = [('hips', None, 'spine05'), ('spine', 'hips', 'spine04'), ('chest', 'spine', 'spine02'), ('neck', 'chest', 'neck01'), ('head', 'neck', 'head'), ('jaw', 'head', 'jaw')]
for s in 'LR':
    for a, b in {'clavicle': 'clav', 'shoulder01': 'clav', 'upperarm01': 'arm', 'upperarm02': 'arm', 'lowerarm01': 'fore', 'lowerarm02': 'foreT', 'wrist': 'hand', 'metacarpal1': 'hand', 'metacarpal2': 'hand', 'metacarpal3': 'hand', 'metacarpal4': 'hand', 'upperleg01': 'leg', 'upperleg02': 'leg', 'lowerleg01': 'shin', 'lowerleg02': 'shin', 'foot': 'foot', 'orbicularis03': 'lidU', 'orbicularis04': 'lidD', 'oculi01': 'brow', 'oculi02': 'brow', 'levator05': 'cheek', 'oris03': 'lipU', 'oris07': 'lipD', 'risorius03': 'ris'}.items(): m2[f'{a}.{s}'] = b + s
    bones += [('clav' + s, 'chest', 'clavicle.' + s), ('arm' + s, 'clav' + s, 'upperarm01.' + s), ('fore' + s, 'arm' + s, 'lowerarm01.' + s), ('foreT' + s, 'fore' + s, 'lowerarm02.' + s), ('hand' + s, 'fore' + s, 'wrist.' + s), ('leg' + s, 'hips', 'upperleg01.' + s), ('shin' + s, 'leg' + s, 'lowerleg01.' + s), ('foot' + s, 'shin' + s, 'foot.' + s), ('toe' + s, 'foot' + s, 'toe3-1.' + s)]
    for k in range(1, 6):
        for j in range(1, 4): m2[f'finger{k}-{j}.{s}'] = f'f{k}{j}{s}'; bones.append((f'f{k}{j}{s}', 'hand' + s if j == 1 else f'f{k}{j-1}{s}', f'finger{k}-{j}.{s}'))
        for j in range(1, 4): m2[f'toe{k}-{j}.{s}'] = 'toe' + s
    for a, b in (('lidU', 'eye'), ('lidD', 'eye'), ('brow', 'oculi01'), ('cheek', 'levator05'), ('lipU', 'oris03'), ('lipD', 'oris07'), ('ris', 'risorius03')): bones.append((a + s, 'head', f'{b}.{s}'))
names = [b[0] for b in bones]; bi = {n: i for i, n in enumerate(names)}; par = {b[0]: b[1] for b in bones}; bpos = np.array([B[b[2]][0] for b in bones])
WT = np.zeros((len(h.v), len(names)), F)
for n, (ix, w) in MW.items():
    q = n
    while q not in m2: q = B[q][2]
    WT[ix, bi[m2[q]]] += w
WT /= np.maximum(WT.sum(1, keepdims=True), 1e-9)
# ------------------------------------------------ Catmull-Clark as a sparse matrix: every attribute follows
#cc>
def cc(n, f, ft):
    q = len(f); e = np.stack([f, np.roll(f, -1, 1)], -1).reshape(-1, 2); k = np.sort(e, 1); u, inv, cnt = np.unique(k, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); E = len(u); fi = np.repeat(np.arange(q), 4)
    FP = sp.csr_matrix((np.full(4 * q, .25), (np.repeat(np.arange(q), 4), f.ravel())), (q, n)); EM = sp.csr_matrix((np.full(2 * E, .5), (np.repeat(np.arange(E), 2), u.ravel())), (E, n)); EF = sp.csr_matrix((1 / cnt[inv], (inv, fi)), (E, q)) @ FP
    bd = cnt == 1; D = sp.diags; EP = D(np.where(bd, 1, .5)) @ EM + D(np.where(bd, 0, .5)) @ EF
    val = np.bincount(u.ravel(), minlength=n).astype(float); nf = np.bincount(f.ravel(), minlength=n).astype(float); bv = np.zeros(n, bool); bv[u[bd].ravel()] = True; val = np.maximum(val, 1); nf = np.maximum(nf, 1)
    VF = D(1 / nf) @ sp.csr_matrix((np.ones(4 * q), (f.ravel(), np.repeat(np.arange(q), 4))), (n, q)) @ FP; VE = D(1 / val) @ sp.csr_matrix((np.ones(2 * E), (u.ravel(), np.repeat(np.arange(E), 2))), (n, E)) @ EM
    VB = sp.csr_matrix((np.ones(2 * bd.sum()), (u[bd].ravel(), np.repeat(np.where(bd)[0], 2))), (n, E)) @ EM; VB = D(.25) @ VB + D(.5 * np.ones(n)) if False else D(np.full(n, .25)) @ VB + D(np.full(n, .5))
    VI = D(1 / val) @ VF + D(2 / val) @ VE + D(np.maximum(val - 3, 0) / val); VP = D((~bv).astype(float)) @ VI + D(bv.astype(float)) @ VB
    S = sp.vstack([VP, EP, FP]).tocsr(); ei = n + inv.reshape(q, 4); c = n + E + np.arange(q); nfac = np.stack([np.stack([f[:, i], ei[:, i], c, ei[:, i - 1]], 1) for i in range(4)], 1).reshape(-1, 4)
    m = ft.mean(1); mid = .5 * (ft + np.roll(ft, -1, 1)); uv = np.stack([np.stack([ft[:, i], mid[:, i], m, mid[:, i - 1]], 1) for i in range(4)], 1).reshape(-1, 4, 2); return S, nfac, uv
#<cc
bm = h.g == 'body'; f0 = h.f[bm]; uv0 = h.vt[h.ft[bm]]; used = np.unique(f0); mp = -np.ones(len(h.v), int); mp[used] = np.arange(len(used)); f0 = mp[f0]; v0 = h.v[used]; w0 = WT[used]
def normals(v, f):
    a = np.cross(v[f[:, 2]] - v[f[:, 0]], v[f[:, 3]] - v[f[:, 1]]); N = np.zeros_like(v)
    for k in range(4): np.add.at(N, f[:, k], a)
    return nrm(N)
def adj(n, f):
    e = np.stack([f, np.roll(f, -1, 1)], -1).reshape(-1, 2); A = sp.csr_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)); A.data[:] = 1; return sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
_A, _N = adj(len(v0), f0), normals(v0, f0); _q = v0.copy()
for _ in range(7): _q = _A @ _q
_d = np.einsum('ij,ij->i', v0 - _q, _N); _l = _d.copy()
for _ in range(12): _l = _A @ _l
_m = np.clip(sum(w0[:, bi[k]] for k in ('spine', 'chest', 'clavL', 'clavR', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR')) + .5 * w0[:, bi['hips']], 0, 1) * ss(bpos[bi['neck']][1] + .02, bpos[bi['neck']][1] - .06, v0[:, 1]); v0 = v0 + _N * (np.clip(_d - _l, -.0075, .0075) * (.75 if HAN else .55) * _m)[:, None]
S1, f1, uv1 = cc(len(v0), f0, uv0); v1, w1 = S1 @ v0, S1 @ w0; 
def muscles(v, f):
    """hand-placed chest and belly muscles on the half-refined mesh"""
    N = normals(v, f); arm = np.clip(W_0('armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'), 0, 1); x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]; fr = ss(.0, .05, z) * (1 - arm); A = adj(len(v), f)
    zone = fr * ss(.105, .080, x) * ss(1.10, 1.14, y) * ss(1.445, 1.415, y); q = v.copy()
    for _ in range(70): q = q + (A @ q - q) * zone[:, None]                       # a calm plane first, then the six pads
    v = q; N = normals(v, f); gr = lambda d, w: np.exp(-(d / w) ** 2); top = 1.440 - .35 * np.maximum(x - .02, 0)
    px = ss(.001, .014, x) * ss(.080, .060, x); rows = [1.372, 1.304, 1.236]; rw = sum(gr(y - r + .10 * np.maximum(x - .03, 0), .0075) for r in rows); pad = px * ss(top + .004, top - .014, y) * ss(1.10, 1.15, y); dome = .55 + .45 * np.sqrt(np.clip(1 - ((x - .037) / .045) ** 2, 0, 1))
    d = fr * (.0100 * pad * dome * (1 - .78 * np.clip(rw, 0, 1)) - .0035 * gr(x, .007) * ss(1.16, 1.20, y) * ss(1.45, 1.42, y) - .0045 * gr(x - .084 - .03 * (y - 1.3), .009) * ss(1.14, 1.19, y) * ss(1.43, 1.38, y))
    pe = 1.446 + 1.6 * np.maximum(x - .125, 0) ** 1.3 - .35 * ss(.05, .0, x) * -.06; d += fr * ss(.004, .03, x) * ss(.225, .18, x) * (.0050 * ss(-.004, .014, y - pe) * ss(.075, .03, y - pe) - .0055 * gr(y - pe + .012, .010))
    an = (y - 1.365) * .8 + (x - .15) * .9; side = (1 - arm) * ss(.108, .135, x) * ss(-.05, .0, z) * ss(1.31, 1.34, y) * ss(1.455, 1.42, y); d += side * .0020 * np.cos(an / .040 * 2 * np.pi)                                     # serratus
    return v + N * d[:, None]
if HAN: W_0 = lambda *n: sum(w1[:, bi[k]] for k in n); v1 = muscles(v1, f1)
S2, f2, uv2 = cc(len(v1), f1, uv1); v2, w2 = S2 @ v1, S2 @ w1
N1, N2 = normals(v1, f1), normals(v2, f2); DX = np.concatenate([h.delta(people.EXPR[k]) for k in ('smile', 'grief')], 1); D2 = S2 @ (S1 @ DX[used]); DN = np.concatenate([normals(v2 + D2[:, i:i + 3], f2) - N2 for i in (0, 3)], 1)
# concavity at two scales: dark painted creases and soft hollows
A2 = adj(len(v2), f2); q = v2.copy()
for _ in range(3): q = A2 @ q
c1 = np.einsum('ij,ij->i', q - v2, N2); 
for _ in range(22): q = A2 @ q
c2 = np.einsum('ij,ij->i', q - v2, N2); q0 = q.copy()
for _ in range(90): q = A2 @ q
c3 = np.einsum('ij,ij->i', q - q0, N2); cav = np.stack([c1, c2, c3], 1); say('mesh', len(f1), len(f2))
# ------------------------------------------------ texel maps
RH = (.632, 1.0, .135, .835)                       # head island in the MakeHuman layout: u0,u1,v0,v1
def texels(f, uv, rect, W, H, at):
    """bilinear splat of per-vertex attributes into a texture; returns covered texel ids and values, and the nearest-texel fill map"""
    u0, u1, a0, a1 = rect; px = np.stack([(uv[..., 0] - u0) / (u1 - u0) * W, (1 - (uv[..., 1] - a0) / (a1 - a0)) * H], -1); ex = np.abs(px - np.roll(px, -1, 1)).max((1, 2)); n = np.clip(np.ceil(ex * 1.35 + 1), 3, 64).astype(int); out = np.zeros((W * H, at.shape[1]), F); hit = np.zeros(W * H, bool)
    for lo in (3, 6, 10, 16, 26, 40): 
        hi = {3: 6, 6: 10, 10: 16, 16: 26, 26: 40, 40: 65}[lo]; m = np.where((n > lo - (lo == 3)) & (n <= hi))[0]
        if not len(m): continue
        t = (np.arange(hi) + .5) / hi; a, b = [x.ravel() for x in np.meshgrid(t, t)]; w = np.stack([(1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b], 1).astype(F)
        for s in range(0, len(m), 4000):
            k = m[s:s + 4000]; p = np.einsum('sk,qkc->qsc', w, px[k].astype(F)).reshape(-1, 2); ok = (p[:, 0] >= 0) & (p[:, 0] < W) & (p[:, 1] >= 0) & (p[:, 1] < H); i = p[:, 1].astype(int) * W + p[:, 0].astype(int); val = np.einsum('sk,qkc->qsc', w, at[f[k]]).reshape(-1, at.shape[1]); out[i[ok]] = val[ok]; hit[i[ok]] = True
    ids = np.where(hit)[0]; fill = distance_transform_edt(~hit.reshape(H, W), return_distances=False, return_indices=True); return ids, out[ids], (fill[0] * W + fill[1]).ravel()
mix = lambda a, b, t: a + (b - a) * np.asarray(t)[..., None]; col = lambda c: np.array(hexc(c), F)
def nz(P, f, s=0, o=1): return sum(vnoise(P, f * 2.1 ** k, s + k * 7) * .5 ** k for k in range(o)) / sum(.5 ** k for k in range(o))
# ------------------------------------------------ regions, in face units
_e = h.part('helper-l-eye')[0]; ERR = float((_e[:, 1].max() - _e[:, 1].min()) / 2); EYC = (_e.max(0) + _e.min(0)) / 2; EYC[2] = _e[:, 2].max() - ERR
def face_xy(P): return np.abs(P[:, 0]) / I_, (P[:, 1] - EYE[1]) / I_, (P[:, 2] - EYE[2]) / I_
my = (MO[1] - EYE[1]) / I_ + .0105; ml = my - .0105; el = lambda x, y, cx, cy, rx, ry: np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2); W_ = lambda w, *n: sum(w[:, bi[k]] for k in n)
from scipy.spatial import cKDTree as KD_
if HAN: _ev = np.zeros(len(h.v), bool); _ev[people.ears()] = True; _q = np.unique(h.f[h.g == 'body']); _q = _q[np.abs(h.v[_q, 0]) > .055 * I_]; _q = _q[np.abs(h.v[_q, 1] - EYE[1]) < .12 * I_]; EKD, EIN = KD_(h.v[_q] * np.where(h.v[_q, :1] < 0, np.array([-1., 1, 1]), 1)), _ev[_q].astype(float)
def EARM(P):
    """1 on the bare skin of the ears (P on the character's left side)"""
    o = np.zeros(len(P)); k = np.where((P[:, 0] > .068 * I_) & (np.abs(P[:, 1] - EYE[1]) < .11 * I_))[0]
    if len(k): d, i = EKD.query(P[k], k=4); w = 1 / (d + 1e-4); o[k] = ss(.82, .99, (EIN[i] * w).sum(1) / w.sum(1)) * np.maximum(ss(.077, .083, P[k, 0] / I_), ss(-.085, -.075, (P[k, 2] - EYE[2]) / I_))
    return o
def bare(P):
    """1 on the hairless face of the vanar"""
    P = P * np.where(P[:, :1] < 0, np.array([-1., 1, 1]), 1); x, y, z = face_xy(P); w = (nz(P, 190, 3) - .5) * .14; D_ = np.stack([el(x, y, 0, my + .002, .048, .036), el(x, y, .031, .004, .038, .029), el(x, y, .026, -.026, .038, .036), el(x, y, 0, .002, .016, .034)]); d = -np.log(np.exp(-9 * D_).sum(0)) / 9 + .07; return np.maximum(ss(1.10, .86, d + w) * ss(-.060, -.030, z), EARM(P))
FL = {'tawny': '#8f5b34', 'dark': '#4b2f1e', 'gold': '#b08454', 'cream': '#cbbda4', 'skin': '#a8694a', 'skinL': '#c48763', 'rose': '#9c553c', 'lip': '#8a4a36', 'palm': '#6f4a3c'} if HAN else {'skin': '#80604c', 'skinL': '#aa8669', 'rose': '#8f5a4b', 'lip': '#7d4f44', 'dark': '#4f3322', 'palm': '#b88560'}
FL = {k: col(c) for k, c in FL.items()}
FING = [n for n in names if n[0] == 'f' and n[1:2].isdigit()]; GR = {'finger': FING, 'hand': ['handL', 'handR'], 'foot': ['footL', 'footR', 'toeL', 'toeR'], 'arm': ['armL', 'armR']}
def groups(w): return np.stack([W_(w, *GR[k]) for k in ('finger', 'hand', 'foot', 'arm')], 1).astype(F)
def belly(P, g):
    P = P * np.where(P[:, :1] < 0, np.array([-1., 1, 1]), 1); x, y = np.abs(P[:, 0]), P[:, 1]; s = bpos[bi['armL']]; yy = [B['spine05'][0][1] - .1, 1.16, 1.30, 1.42, s[1] - .02, s[1] + .05, s[1] + .13]; hw = np.interp(y, yy, [.06, .075, .085, .125, .15, .085, .055]); j = (nz(P, 26, 9, 2) - .5) * .060; return ss(.018, -.018, x - hw + j) * ss(-.02, .03, P[:, 2]) * (1 - g[:, 3])
def paint_body(P, N, c, g):
    a, b = np.clip(c[:, 0] / .00035, -1, 1), np.clip(c[:, 1] / .004, -1, 1); up = ss(-.9, .9, N[:, 1]); big = nz(P, 7, 1, 3); fine = nz(P, 130, 2, 2); hand = g[:, 0] + g[:, 1]; foot = g[:, 2]
    if HAN:
        C = mix(np.tile(FL['tawny'], (len(P), 1)), FL['gold'], .55 * ss(.35, .75, big)); C = mix(C, FL['dark'], .20 * ss(.02, -.10, P[:, 2]) * ss(.3, .7, 1 - big) + .0); C = mix(C, FL['cream'], belly(P, g) * .95)
        sk = np.maximum(ss(.55, .9, hand) * ss(.35, .75, g[:, 0] + .45 * (nz(P, 90, 5) - .5)), ss(.5, .9, foot) * ss(.06, .03, P[:, 1])); C = mix(C, FL['skin'] * .85, sk); st = nz(P * np.array([1, .18, 1]), 420, 11, 2); C = C * (.72 + .56 * st)[:, None]; ht = .5 + .5 * (st - .5) * (1 - sk) + .25 * (fine - .5)
    else:
        sk = np.ones(len(P)); C = mix(np.tile(FL['skin'], (len(P), 1)), FL['skinL'], .55 * ss(.3, .75, big) + .25 * ss(.2, -.9, a)); C = mix(C, FL['rose'], .30 * np.maximum(ss(.5, .9, hand) * ss(-.1, -.6, b), ss(.5, .9, foot) * .6) + .10 * nz(P, 16, 8, 2)); C = mix(C, FL['dark'], .16 * ss(.74, .90, nz(P, 210, 12))); ht = .5 + .30 * (fine - .5) + .25 * (nz(P, 420, 6) - .5)
    kc = .30 if HAN else .40; C = mix(C, C * np.array([.42, .26, .24]), kc * (1 - .6 * ss(.0, -.06, P[:, 2])) * ss(.18, .95, a)); C = mix(C, C * np.array([.50, .38, .40]), (.55 if HAN else .38) * ss(.06, .75, b)); C = mix(C, C * 1.22, .6 * ss(-.10, -.8, b)); d3 = np.clip(c[:, 2] / .0065, -1, 1) * (1 - ss(.3, .8, hand)); C = mix(C, C * np.array([.50, .36, .36]), (.28 if HAN else .18) * (1 - .6 * ss(.0, -.06, P[:, 2])) * ss(.05, .80, d3)); C = mix(C, C * 1.26, .7 * ss(-.05, -.7, d3)); C *= (.90 + .16 * up)[:, None]
    return C, ht - .22 * ss(.2, 1, a), np.clip(.62 - .12 * ss(.1, -.9, b) * sk + .2 * (1 - sk), .2, 1), sk
def paint_head(P, N, c, w):
    x, y, z = face_xy(P); a, b = np.clip(c[:, 0] / .00022, -1, 1), np.clip(c[:, 1] / .0022, -1, 1); big = nz(P, 14, 1, 3); po = nz(P, 900, 2, 2); fine = nz(P, 240, 5, 2); front = ss(-.07, -.03, z); nose = ss(1.15, .5, el(x, y, 0, (K['nose'][1] - EYE[1]) / I_, .024, .018)) * front; lip = ss(1.06, .90, el(x, y, 0, ml - .0005, .0270 if HAN else .0235, .0062 if HAN else .0075) + (nz(P, 300, 3) - .5) * .12) * front; cheek = ss(1.1, .2, el(x, y, .042, -.030, .026, .022)) * front; sock = ss(1.15, .55, el(x, y, .0325, .002, .026, .019)) * front; ear = ss(.066, .078, x) * ss(-.10, -.06, z)
    C = mix(np.tile(FL['skin'], (len(P), 1)), FL['skinL'], .30 + .5 * ss(.3, .7, big)); C = mix(C, FL['rose'], (.30 * nose + .16 * cheek + .25 * ear) if HAN else (.42 * nose + .30 * cheek + .30 * ear)); C = mix(C, FL['lip'], (.50 if HAN else .72) * lip); C = mix(C, FL['rose'] * .55, (.06 if HAN else .32) * sock); ht = .5 + .20 * (po - .5) + .16 * (fine - .5); ro = .50 - .10 * nose - .14 * lip + .10 * (fine - .5)
    if HAN:
        m = bare(P); d = nrm(P - np.array([0, EYE[1] - .03 * I_, EYE[2] - .05])); st = nz(np.stack([np.arctan2(P[:, 0], P[:, 1] - EYE[1] + .02) * .11, np.linalg.norm(P - EYE * np.array([0, 1, 1]), axis=1) * .15, P[:, 2] * .2], 1), 420, 11, 2)
        fu = mix(np.tile(FL['tawny'], (len(P), 1)), FL['gold'], ss(.3, .7, big)); fu = mix(fu, FL['cream'], .8 * ss(-.05, -.11, y + .2 * np.maximum(x - .03, 0)) * front * ss(-.1, .0, z + .06)); fu = mix(fu, col('#a8601f'), .85 * ss(1.25, .55, el(x, y, .066, -.042, .026, .046)) * ss(-.11, -.06, z)); fu = mix(fu, col('#4a2a16'), .80 * ss(1.25, .8, np.abs(y - bro(x)) / .0062) * ss(.008, .014, x) * ss(.060, .052, x) * front); fu = fu * (.70 + .6 * st)[:, None]; C = mix(fu, C, m); ht = ht * m + (1 - m) * (.5 + .5 * (st - .5)); ro = ro * m + .8 * (1 - m)
    else:
        m = np.ones(len(P)); yy = y * I_; wv = (nz(P, 30, 21, 2) - .5) * .010; fr = ss(.030, .040, y) * ss(.078, .066, y) * ss(.046, .030, x) * front; ln = np.exp(-(np.abs(((yy + wv + .0012 * np.cos(P[:, 0] * 60)) / .0098) % 1 - .5) / .085) ** 2) * fr * ss(.25, .55, nz(P, 42, 22)); dx, dy = x - .047, y + .001; an = np.arctan2(dy, np.maximum(dx, 1e-4)); cr = np.exp(-(np.abs((an / .42 + .15 * np.sin(dx * 300)) % 1 - .5) / .11) ** 2) * ss(.001, .007, dx) * ss(.030, .014, dx) * ss(.024, .014, np.abs(dy)) * front
        L = np.maximum(ln * .85, cr * .7); C = mix(C, C * np.array([.45, .30, .27]), .70 * L); ht = ht - .34 * L; C = mix(C, FL['dark'], .16 * ss(.72, .90, nz(P, 260, 12, 2))); C = mix(C, np.array([.55, .50, .46], F), .30 * ss(-.045, -.06, y) * front)
    rr = np.linalg.norm(P - np.array([0, EYC[1], EYC[2]]) - np.stack([np.sign(P[:, 0]) * EYC[0], 0 * x, 0 * x], 1), axis=1) / ERR; kl = ss(1.17, 1.07, rr) * front * np.where(P[:, 1] > EYC[1] - .0015, 1, .62); C = mix(C, col('#1c100c'), (0 if HAN else .25) * kl); ro = ro + .1 * kl; m = np.maximum(m, kl)
    if HAN:
        tx = x; ty = y; U = np.where(ty < .0235, np.abs(np.sqrt(tx ** 2 + (ty - .0235) ** 2) - .0068), np.abs(tx - .0068 - .05 * (ty - .0235))); tk = ss(.0021, .0013, U) * ss(.066, .060, ty) * ss(.0150, .0162, ty) * front; rd = ss(.0021, .0012, np.abs(tx) * (1 + .6 * ss(.045, .06, ty))) * ss(.0210, .0235, ty) * ss(.064, .060, ty) * front
        C = mix(mix(C, col('#e9dcc0'), .94 * tk), col('#b0201a'), .95 * rd); ht = ht + .10 * tk + .08 * rd; m = np.maximum(m, np.maximum(tk, rd))
    else:
        tk = ss(.0032, .0022, x) * ss(.018, .021, y) * ss(.064, .058, y) * front; rd = ss(.0042, .0032, np.sqrt(x ** 2 + (y - .0155) ** 2)) * front; C = mix(mix(C, col('#d8a640'), .85 * tk * (.75 + .5 * fine)), col('#a81e18'), .95 * rd)
    lid = ss(1.25, .75, el(x, y, .033, .004, .026, .022)); a = a * (1 - .70 * lid); b = b * (1 - .75 * lid); hl = ss(1.5, .8, el(x, y, .050, -.040, .020, .032)) if HAN else 0 * x; b = b * (1 - .85 * hl)
    a = a if HAN else a * (1 - .8 * ss(1.15, .7, el(x, y, .024, -.030, .020, .017))); b = b if HAN else b * (1 - .6 * ss(1.15, .7, el(x, y, .024, -.030, .020, .017)))
    C = mix(C, C * np.array([.38, .22, .20]), .85 * ss(.15, .95, a)); C = mix(C, C * np.array([.60, .46, .47]), .65 * ss(.12, .9, b)); C = mix(C, C * 1.25, .5 * ss(-.15, -.9, b)); return C, ht - .20 * ss(.2, 1, a), np.clip(ro, .2, 1), m
def tips():
    o = {}
    for s in 'LR':
        for k in range(1, 6): a, b = bpos[bi[f'f{k}2{s}']], bpos[bi[f'f{k}3{s}']]; d = nrm(b - a); m = w1[:, bi[f'f{k}3{s}']] > .5; q = (v1[m] - b) @ d; o[f'{k}{s}'] = b + d * q.max()
    return o
TIP = tips()
def paint_hand(P, N, c, g):
    """skin of the hand: knuckle folds, palm side folds, tendons, veins, darker knuckles"""
    C, ht, ro, sk = paint_body(P, N, c, g); fold = np.zeros(len(P)); kn = np.zeros(len(P)); ten = np.zeros(len(P)); s_ = np.where(P[:, 0] > 0, 1, 0)
    for side, S in (('L', 1), ('R', 0)):
        m = np.where(s_ == S)[0]; H = bpos[bi['hand' + side]]; M3 = bpos[bi['f31' + side]]; d = nrm(M3 - H); ac = bpos[bi['f21' + side]] - bpos[bi['f51' + side]]; pn = nrm(np.cross(d, ac)) * (1 if S else -1); p, n_ = P[m], N[m]; dz_ = ss(.0, .5, -(n_ @ pn)); pl = ss(.15, .6, n_ @ pn); wob = (nz(p, 260, 41) - .5) * .0016
        for k in range(1, 6):
            Q_ = [bpos[bi[f'f{k}{j}{side}']] for j in (1, 2, 3)] + [TIP[f'{k}{side}']]; scl = {1: 1.15, 5: .8}.get(k, 1.0) * I_
            for j in (0, 1, 2):
                if k == 1 and j == 0: continue
                dd = nrm(Q_[j + 1] - Q_[j]); r = p - Q_[j]; a = r @ dd + wob; rad = np.linalg.norm(r - (r @ dd)[:, None] * dd, axis=1); near = ss(.017, .011, rad) * scl; fz_ = dz_ if k > 1 else ss(-.2, .4, -(n_ @ pn) + .6 * np.abs(n_ @ nrm(ac))); w_ = .0060 * scl
                if j: fold[m] += near * (fz_ * np.exp(-(a / w_) ** 2) * (np.exp(-((a + .0032) / .00062) ** 2) + np.exp(-(a / .00070) ** 2) + np.exp(-((a - .0034) / .00060) ** 2)) + pl * (np.exp(-(a / .00080) ** 2) + .6 * np.exp(-((a - .0030) / .0006) ** 2)))
                kn[m] += near * fz_ * np.exp(-(a / (.0085 if j else .011)) ** 2) * (.8 if j else 1)
            if k > 1: t = np.clip(((p - H) @ nrm(Q_[0] - H)) / np.linalg.norm(Q_[0] - H), 0, 1); q = H + t[:, None] * (Q_[0] - H); dl = np.linalg.norm((p - q) - ((p - q) @ pn)[:, None] * pn, axis=1); ten[m] += dz_ * np.exp(-(dl / .0030) ** 2) * ss(.25, .6, t) * ss(1.02, .9, t)
    fold = np.clip(fold, 0, 1); kn = np.clip(kn, 0, 1); ve = ss(.060, .012, np.abs(nz(P, 34, 51, 2) - .5)) * ss(.5, .2, g[:, 0]); C = mix(C, FL['rose'] * .9, .34 * kn); C = mix(C, C * np.array([.42, .30, .28]), .72 * fold); C = C * (1 + .16 * ten)[:, None]; C = mix(C, C * np.array([.84, .86, .92]), (.10 if HAN else .45) * ve); return C, ht - .30 * fold + .16 * ten + (.05 if HAN else .14) * ve, np.clip(ro - .05 * kn, .2, 1), sk
bro = lambda x: .0315 + .0095 * np.sin(np.clip((x - .010) / .046, 0, 1) * 2.5)
def texture(name, f, uv, v, N, c, w, rect, W, H, fn):
    W, H = W // DR, H // DR; at = np.concatenate([v, N, c, groups(w)], 1).astype(F); ids, A, fill = texels(f, uv, rect, W, H, at); out = np.zeros((W * H, 6), F)
    for s in range(0, len(ids), 400000):
        q = A[s:s + 400000]; C, ht, ro, m = fn(q[:, :3].astype(float), nrm(q[:, 3:6]), q[:, 6:9], q[:, 9:]); out[ids[s:s + 400000]] = np.concatenate([np.clip(C, 0, 1), ht[:, None], ro[:, None], m[:, None]], 1)
    out = out[fill]; sr = np.where(out[:, :3] < .0031308, out[:, :3] * 12.92, 1.055 * np.maximum(out[:, :3], 1e-6) ** (1 / 2.4) - .055); Image.fromarray((np.clip(sr, 0, 1) * 255).astype(np.uint8).reshape(H, W, 3)).save(f'{OUT}/{WHO}_{name}.jpg', quality=94); Image.fromarray((np.clip(out[:, 3:], 0, 1) * 255).astype(np.uint8).reshape(H, W, 3)).save(f'{OUT}/{WHO}_{name}_d.jpg', quality=95); say('texture', name, len(ids))
# ------------------------------------------------ split head / body, drop what clothes always hide
cen1, cen2 = v1[f1].mean(1), v2[f2].mean(1); is_head = lambda uv, c: (np.abs(c[:, 0]) < .22) & (uv[..., 0].min(1) > RH[0]) & (uv[..., 1].min(1) > RH[2]) & (uv[..., 1].max(1) < RH[3])
hd2, hd1 = is_head(uv2, cen2), is_head(uv1, cen1); inm_ = lambda uv, c: (uv[..., 0].min(1) > .74) & (uv[..., 1].max(1) < .14) & (np.abs(c[:, 0]) < .15); inm2 = inm_(uv2, cen2); HR = (.34, .80, 0, .21); is_hand = lambda uv, w, f: (W_(w, *FING, 'handL', 'handR')[f].min(1) > .30) & (uv[..., 0].min(1) > HR[0]) & (uv[..., 0].max(1) < HR[1]) & (uv[..., 1].max(1) < HR[3]); hn2, hn1 = is_hand(uv2, w2, f2), is_hand(uv1, w1, f1)           # inside of the mouth
sock_ = lambda c: (c[:, 1] > EYE[1] - .05 * I_) & (c[:, 1] < EYE[1] + .05 * I_) & (np.abs(c[:, 0]) < .062 * I_) & (c[:, 2] > EYE[2] - .06 * I_)     # the bag behind the eyeball: no fur, not drawn
ny = B['neck01'][0][1] - .012
def part(v, N, f, uv, w, keep, rect, mo=None):
    f, uv = f[keep], uv[keep]; u0, u1, a0, a1 = rect; U = np.stack([(uv[..., 0] - u0) / (u1 - u0), (uv[..., 1] - a0) / (a1 - a0)], -1).reshape(-1, 2); key = np.concatenate([f.reshape(-1, 1), np.round(U * 65535)], 1).astype(np.int64); u, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); q = inv.reshape(-1, 4); vi = u[:, 0]; si, sw = top4(w[vi])
    return dict(v=v[vi].astype(F), n=N[vi].astype(F), t=np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]).astype(np.uint32), c=None, uv=U[ix].astype(F), si=si, sw=sw, m=mo[0][vi] if mo else None, mn=mo[1][vi] if mo else None)
def top4(w): ix = np.argsort(-w, 1)[:, :4]; q = np.take_along_axis(w, ix, 1); return ix.astype(np.uint8), (q / np.maximum(q.sum(1, keepdims=True), 1e-9)).astype(F)
if '--notex' not in sys.argv:
    PID = os.fork()                                    # two textures at once
    if PID == 0:
        texture('hand', f2[hn2], uv2[hn2], v2, N2, cav, w2, HR, 4096, 1856, paint_hand); texture('head', f2[hd2], uv2[hd2], v2, N2, cav, w2, RH, 2048, 3840, paint_head); os._exit(0)
    texture('body', f2[~hd2 & ~inm2], uv2[~hd2 & ~inm2], v2, N2, cav, w2, (0, 1, 0, 1), 3072, 3072, paint_body); os.waitpid(PID, 0)
parts = {'body': part(v1, N1, f1, uv1, w1, ~hd1 & ~inm_(uv1, cen1) & ~hn1 & ~sock_(cen1), (0, 1, 0, 1)), 'hands': part(v2, N2, f2, uv2, w2, hn2, HR), 'head': part(v2, N2, f2, uv2, w2, hd2, RH, (D2, DN)), 'mouth': part(v2, N2, f2, uv2, w2, inm2, (0, 1, 0, 1), (D2, DN))}
def teeth():
    o = []
    for nm, b in (('upper', 'head'), ('lower', 'jaw')):
        tv, tf, tvt, tft, _ = h.part(f'helper-{nm}-teeth'); S, tf, tu = cc(len(tv), tf, tvt[tft]); tv = S @ tv; tv[:, 0] *= .88; tv[:, 2] -= (.009 if nm == 'lower' else .004) * I_ * HAN; W = np.zeros((len(tv), len(names))); W[:, bi[b]] = 1; o.append(part(tv, normals(tv, tf), tf, tu, W, np.ones(len(tf), bool), (0, 1, 0, 1)))
    k = len(o[0]['v']); return {q: (np.concatenate([o[0][q], o[1][q]]) if q != 't' else np.concatenate([o[0]['t'], o[1]['t'] + k]).astype(np.uint32)) for q in ('v', 'n', 't', 'uv', 'si', 'sw')}
parts['teeth'] = teeth()
# ------------------------------------------------ hair: every strand is a tapered ribbon that carries the weights of its root
rng = np.random.default_rng(7)
def roots(v, N, f, w, n, dens):
    c = v[f].mean(1); a = np.linalg.norm(np.cross(v[f[:, 2]] - v[f[:, 0]], v[f[:, 3]] - v[f[:, 1]]), axis=1) * np.maximum(dens(c, nrm(N[f].mean(1)), w[f].mean(1)), 0); k = rng.choice(len(f), n, p=a / a.sum()); s, t = rng.random((2, n, 1)); q = f[k]; W = np.concatenate([(1 - s) * (1 - t), s * (1 - t), s * t, (1 - s) * t], 1); roots.c = np.einsum('ij,ijk->ik', W, cav[q]) if len(v) == len(cav) else np.zeros((n, 3)); roots.m = np.einsum('ij,ijk->ik', W, D2[q]) if len(v) == len(D2) else None; return np.einsum('ij,ijk->ik', W, v[q]), nrm(np.einsum('ij,ijk->ik', W, N[q])), np.einsum('ij,ijk->ik', W, w[q])
def strands(P, N, w, d0, L, seg, step_dir, width, colr, clump=0, clump_n=1, root_dark=.62, tip=1.12, shade=None, sink=.0006, flat=.0, lock=0, surf=None, even=0):
    """step_dir(p, d, s) -> new direction; colr (n,3)"""
    n = len(P); tone = np.ones(n); pts = [P - N * sink]; d = nrm(d0); sl = (L / seg)[:, None]
    for i in range(seg): d = nrm(step_dir(pts[-1], d, (i + .5) / seg)); pts.append(pts[-1] + d * sl)
    Q = np.stack(pts, 1)
    if clump:
        from scipy.spatial import cKDTree
        g = rng.choice(n, clump_n, replace=False); dk, k = cKDTree(P[g]).query(P); tone = (1 - lock * ss(.55, 1.5, dk / np.median(dk))) * (1 + .5 * lock * rng.uniform(-1, .7, clump_n)[k]); s = (np.arange(seg + 1) / seg) ** 1.3; Q = Q + (Q[g][k] - Q) * (s[None, :, None] * clump * rng.uniform(.6, 1, (n, 1, 1)))
    T = nrm(np.gradient(Q, axis=1)); NB = surf(Q.reshape(-1, 3)).reshape(Q.shape) if surf else np.broadcast_to(N[:, None], T.shape); sd = nrm(np.cross(T, NB + rng.normal(0, flat, (n, 1, 3)) if flat else NB)); tp = np.interp(np.arange(seg + 1) / seg, [0, .15, .6, 1], [.8, 1, .85, .06]); wd = (np.asarray(width) * rng.uniform(.7, 1.3, n))[:, None, None] * tp[None, :, None] * .5
    X = np.stack([Q - sd * wd, Q + sd * wd], 2).reshape(n, -1, 3); nn = nrm(np.cross(sd, T)); nn *= np.sign(np.einsum('ijk,ijk->ij', nn, NB))[..., None] + 1e-6; nn = nrm(nn * .55 + NB * .6); nn = np.repeat(nn, 2, 1).reshape(n, -1, 3); s = np.arange(seg + 1) / seg; g = np.interp(s, [0, .35, 1], [root_dark, 1, tip]); C = colr[:, None] * tone[:, None, None] * (1 + (1 - even) * (rng.uniform(.82, 1.14, (n, 1, 1)) - 1)) * np.repeat(g, 2)[None, :, None]
    mm = getattr(strands, 'm', None); strands.m = None; mm = roots.m if mm is None else mm; mm = mm if mm is not None and len(mm) == n else np.zeros((n, 6))
    b = (np.arange(n) * (seg + 1) * 2)[:, None, None]; r = np.arange(seg)[None, :, None] * 2; t = (b + r + np.array([0, 1, 2, 2, 1, 3])[None, None]).reshape(-1, 3); si, sw = top4(w); m = (seg + 1) * 2
    return dict(v=X.reshape(-1, 3).astype(F), n=nn.reshape(-1, 3).astype(F), t=t.astype(np.uint32), c=C.reshape(-1, 3).astype(F), si=np.repeat(si, m, 0), sw=np.repeat(sw, m, 0), m=np.repeat(mm, m, 0).astype(F))
def join(*a):
    o = {k: np.concatenate([x[k] for x in a]) for k in ('v', 'n', 'c', 'si', 'sw', 'm')}; off = np.cumsum([0] + [len(x['v']) for x in a[:-1]]); o['t'] = np.concatenate([x['t'] + k for x, k in zip(a, off)]).astype(np.uint32); return o
tang = lambda d, N: nrm(d - N * np.einsum('ij,ij->i', d, N)[:, None]); up = np.array([0, 1., 0]); X_ = lambda P: np.sign(P[:, :1]); one = lambda P: np.ones(len(P))
sock2 = sock_(cen2) & ~hd2; f2h, f2b = f2[hd2], f2[~hd2 & ~inm2 & ~sock2]; f1b = f1[~hd1]
def eye_rim():
    """the real edge of both lids, measured on the mesh: rooted natural lashes and the wet pink edge that seals lid and eyeball"""
    from scipy.spatial import cKDTree
    from scipy.ndimage import gaussian_filter1d as gf
    import bpy; from mathutils import Vector; from mathutils.bvhtree import BVHTree
    e_ = h.part('helper-l-eye')[0]; R = np.ptp(e_[:, 1]) / 2; c0 = np.array([(e_[:, 0].max() + e_[:, 0].min()) / 2, (e_[:, 1].max() + e_[:, 1].min()) / 2, e_[:, 2].max() - R]); line, wet = [], []
    q = f2[hd2]; u = (np.arange(6) + .5) / 6; a, b = [k.ravel()[:, None] for k in np.meshgrid(u, u)]; BW = np.concatenate([(1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b], 1)
    for S_, x in (('L', 1), ('R', -1)):
        c = c0 * [x, 1, 1]; near = q[np.linalg.norm(v2[q].mean(1) - c, axis=1) < 2.2 * R]; sm = lambda A: np.einsum('pk,fkj->fpj', BW, A[near]).reshape(-1, A.shape[1]); P, N_, W, M_ = sm(v2), nrm(sm(N2)), sm(w2), sm(D2); o = P - c; r = np.linalg.norm(o, axis=1)
        ok = (o[:, 2] > .15 * R) & (r > .96 * R) & (r < 1.9 * R); P, N_, W, M_, o, r = [k[ok] for k in (P, N_, W, M_, o, r)]; X = np.stack([o[:, 0] * x, o[:, 1]], 1)
        A = 120; ctr = np.zeros(2)
        for _ in range(4):                             # opening seen from the front: nearest skin in every direction
            d = X - ctr; th = np.arctan2(d[:, 1], d[:, 0]); rad = np.linalg.norm(d, axis=1); k = np.round((th / 6.28318 % 1) * A).astype(int) % A; lim = np.full(A, 9.); np.minimum.at(lim, k, rad); an = np.arange(A) / A * 6.28318; E2 = ctr + np.stack([np.cos(an), np.sin(an)], 1) * lim[:, None]; ctr = (E2.max(0) + E2.min(0)) / 2
        E2 = gf(E2, 1.1, axis=0, mode='wrap'); tree = cKDTree(X); out = (r > .99 * R) & (N_[:, 2] > -.35); T3 = cKDTree(np.c_[X[out], o[out, 2] * .25]); idx = np.where(out)[0]
        fq = q[np.linalg.norm(v2[q].mean(1) - c, axis=1) < 3 * R]; tr_ = np.concatenate([fq[:, [0, 1, 2]], fq[:, [0, 2, 3]]]); bvh = BVHTree.FromPolygons(v2.tolist(), tr_.tolist())
        def on(p2, lift=.0004):
            """the skin right behind p2 as the camera sees it: point, normal, weights, expression; just inside the opening it slides out to the lid edge"""
            o_ = []
            for a in p2:
                e = a - ctr; l_ = max(np.linalg.norm(e), 1e-9)
                for st in range(14):
                    b_ = a + e / l_ * st * .00012; hit = bvh.ray_cast(Vector((c[0] + x * b_[0], c[1] + b_[1], c[2] + 3 * R)), Vector((0, 0, -1)), 2.9 * R)
                    if hit[0] is not None and np.linalg.norm(np.array(hit[0]) - c) > .97 * R: break
                if hit[0] is None: hit = bvh.find_nearest(Vector((c[0] + x * a[0], c[1] + a[1], c[2] + R)))
                T_ = tr_[hit[2]]; H_ = np.array(hit[0]); A_, B_, C_ = v2[T_]; M3 = np.stack([B_ - A_, C_ - A_], 1); uv_ = np.linalg.lstsq(M3, H_ - A_, rcond=None)[0]; bw = np.clip([1 - uv_.sum(), uv_[0], uv_[1]], 0, 1); bw /= bw.sum(); n = nrm(bw @ N2[T_]); p = H_.copy(); p[0], p[1] = c[0] + x * a[0], c[1] + a[1]; o_.append((p + n * lift * .6 + np.array([0, 0, lift * .6]), n, bw @ w2[T_], bw @ D2[T_]))
            return [np.array(k) for k in zip(*o_)]
        io, ii = E2[:, 0].argmax(), E2[:, 0].argmin(); up_ = np.arange(io, ii + 1) if ii > io else np.arange(io, ii + A + 1); lo = np.arange(up_[-1], io + A + 1); res = lambda s_, n: (lambda g: np.stack([np.interp(g, np.r_[0, np.cumsum(np.linalg.norm(np.diff(s_, axis=0), axis=1))], s_[:, m]) for m in (0, 1)], 1))(np.linspace(0, np.linalg.norm(np.diff(s_, axis=0), axis=1).sum(), n))
        U2, L2 = res(E2[up_ % A], 90), res(E2[lo % A], 90); eye_rim.info = (np.ptp(E2[:, 0]) * 1e3, np.ptp(E2[:, 1]) * 1e3, R * 1e3)
        def strip(rows, store, colr):
            n = len(rows[0][0]); V_ = np.stack([k[0] for k in rows], 1).reshape(-1, 3); nn = np.stack([k[1] for k in rows], 1).reshape(-1, 3); w_ = np.stack([k[2] for k in rows], 1).reshape(len(V_), -1); mm = np.stack([k[3] for k in rows], 1).reshape(len(V_), -1); m = len(rows); g = (np.arange(n - 1)[:, None] * m + np.arange(m - 1)).ravel(); t = np.stack([g, g + 1, g + m, g + m, g + 1, g + m + 1], 1).reshape(-1, 3); si, sw = top4(w_); store.append(dict(v=V_.astype(F), n=nn.astype(F), t=t.astype(np.uint32), c=np.tile(colr, (len(V_), 1)).astype(F), si=si, sw=sw, m=mm.astype(F)))
        def normal2(C): t = nrm(np.gradient(C, axis=0)); n = np.stack([t[:, 1], -t[:, 0]], 1); return n * np.sign(np.einsum('ij,ij->i', n, C - C.mean(0)).sum())
        s_ = np.linspace(0, 1, 90)                     # 0 = outer corner, 1 = inner corner (upper lid)
        nu, nl = gf(normal2(U2), 2, axis=0), gf(normal2(L2), 2, axis=0)
        for C_, n2, up1 in ((U2, nu, 1), (L2, nl, 0)):      # wet edge: from the lid to just under the surface of the eyeball
            inn = ss(.80, 1, s_) if up1 else ss(.20, 0, s_); otr = ss(.10, 0, s_) if up1 else ss(.90, 1, s_); wd = ((.0004 if up1 else .0007) + .0034 * inn ** 2 + .0016 * otr) * I_; a_ = on(C_ + n2 * .0002, .0001); rows = [a_]
            for f_, rr in ((.15, 1.006), (.32, 1.003), (.5, 1.000), (.68, .996), (.86, .989), (1, .972)): p2 = C_ - n2 * (wd * f_)[:, None]; z = np.sqrt(np.maximum((rr * R) ** 2 - (p2 ** 2).sum(1), (.2 * R) ** 2)); p3 = c + np.stack([p2[:, 0] * x, p2[:, 1], z], 1); rows.append((p3, nrm(p3 - c), a_[2], a_[3]))
            strip(rows, wet, col('#b0605a'))
        # natural lashes, no kohl: upper lid ~120 in several rows, a quarter of the eye long, dipping forward and then curling up; lower lid fewer, shorter, finer
        for C_, n2, m, up1 in ((U2, nu, 124, 1), (L2, nl, 54, 0)):
            t = np.sort((np.arange(m) + .5) / m * .80 + .05 + rng.normal(0, .004, m)); t = t if up1 else 1 - t[::-1]; i = np.clip(t, 0, .999) * 89; i0 = i.astype(int); p2 = C_[i0] + (C_[i0 + 1] - C_[i0]) * (i - i0)[:, None] + n2[i0] * (.0001 + .0007 * rng.random(m))[:, None] * I_; A_, n, ww, mm = on(p2, .0001)
            ou = ss(.80, .10, t) if up1 else ss(.20, .90, t); g_ = rng.normal(0, .10, m // 4 + 1)[np.arange(m) // 4]; fan = np.array([x, 0, 0]) * (.10 + .55 * ou + g_)[:, None]; L = (((.0042 + .0014 * ou) if up1 else (.0020 + .0006 * ou)) if HAN else ((.0058 + .0016 * ou) if up1 else (.0032 + .0008 * ou))) * np.sin(np.clip(t, .04, .96) * 3.14159) ** .25 * I_ * rng.uniform(.72, 1.08, m) * (1 if HAN else .7); z_ = np.array([0, 0, 1.])
            strands.m = mm; line.append(strands(A_, n, ww, n * .6 + z_ * .7 + fan - up * (.12 if up1 else .35), L, 6, (lambda p, d, s, f=fan: d + up * (.10 + .42 * s) + f * .10) if up1 else (lambda p, d, s, f=fan: d + up * (-.16 + .22 * s) + f * .10), (.00030 if up1 else .00020) * I_, mix(np.tile(col('#3a2014') if HAN else col('#8d8276'), (m, 1)), col('#5f3a22') if HAN else col('#b9ae9f'), rng.random(m) ** 2), root_dark=.9, tip=1.15))
    return join(*line), join(*wet)
say('fur')
if HAN:
    lim = [bpos[bi['arm' + s]] for s in 'LR']
    def flow_b(P, N, w):
        d = np.zeros_like(P) + np.array([0, -1., 0]) + np.stack([np.sign(P[:, 0]) * .25, 0 * P[:, 0], 0 * P[:, 0]], 1)
        for s in 'LR':
            a = nrm(bpos[bi['fore' + s]] - bpos[bi['arm' + s]]); b = nrm(bpos[bi['hand' + s]] - bpos[bi['fore' + s]]); k = nrm(bpos[bi['f31' + s]] - bpos[bi['hand' + s]]); d = mix(d, a, np.clip(W_(w, 'arm' + s), 0, 1)); d = mix(d, b, np.clip(W_(w, 'fore' + s, 'foreT' + s), 0, 1)); d = mix(d, k, np.clip(W_(w, 'hand' + s, *[n for n in names if n[0] == 'f' and n[1:2].isdigit() and n[-1] == s]), 0, 1))
        return tang(d + .30 * np.stack([nz(P, 14, 31) - .5, nz(P, 14, 32) - .5, nz(P, 14, 33) - .5], 1) * 2, N)
    finger = [n for n in names if n[0] == 'f' and n[1:2].isdigit()]
    def fdens(c, N, w): return (1 - ss(.25, .6, W_(w, *finger))) * ss(.05, .09, c[:, 1]) * np.where((c[:, 1] < bpos[bi['hips']][1] - .10) & (c[:, 1] > .42), .0, 1) * (1 - .75 * W_(w, 'footL', 'footR')) * (1 - ss(.5, .9, W_(w, 'handL', 'handR')) * ss(-.1, .5, np.einsum('ij,j->i', N, np.array([0, -1., 0]))))
    P, N, w = roots(v2, N2, f2b, w2, 210000, fdens); C, *_ = paint_body(P, N, roots.c * np.array([.5, 1, 1]), groups(w)); d = flow_b(P, N, w); bl = belly(P, groups(w)); L = (.0095 + .004 * bl + .002 * ss(1.55, 1.68, P[:, 1]) * (1 - W_(w, 'armL', 'armR'))) * (1 - .45 * W_(w, 'handL', 'handR', 'foreTL', 'foreTR')) * rng.uniform(.7, 1.25, len(P)); parts['bodyFur'] = strands(P, N, w, d + N * .42, L, 2, lambda p, q, s: q - N * .30, .00155, C, root_dark=.80, tip=1.12, even=.5)
    def hd(c, N, w): x, y, z = face_xy(c); return (1 - ss(.02, .30, bare(c))) * ss(.95, 1.15, np.minimum(el(x, y, .032, .001, .032, .022), np.minimum(el(x, y, 0, my, .038, .036), el(x, y, 0, -.02, .022, .030))) + 9 * (z < -.13)) * (1 - .93 * ss(.0108, .0066, np.abs(y + .0004 - bro(x))) * ss(.004, .010, x) * ss(.060, .052, x) * (z > -.06)) * ss(.055, .035, y - .02 * 0) * (1 + 1.4 * ss(.02, -.05, y)) * np.where(x > .088, .7, 1)
    def flow_h(P, N): x, y, z = face_xy(P); d = nrm(P - np.array([0, EYE[1] - .032 * I_, EYE[2] + .01])) + np.array([0, -.9, 0]) * ss(.0, -.05, y)[:, None] + np.array([0, -.15, -.9]) * ss(.0, -.05, z)[:, None]; return tang(d, N)
    P, N, w = roots(v2, N2, f2h, w2, 76000, hd); C, *_ = paint_head(P, N, roots.c * np.array([.4, 1, 1]), w); x, y, z = face_xy(P); edge = ss(.0, .6, 1 - bare(P)); wh = ss(.020, -.035, y) * ss(.036, .060, x) * ss(-.13, -.05, z); ch = ss(-.055, -.10, y) * ss(-.09, -.03, z); L = (.0055 + .0045 * ss(1.0, 1.5, el(x, y, 0, -.03, .055, .07)) + .013 * wh + .0035 * ch + .003 * ss(-.09, -.12, y)) * np.where(x > .078, .42, 1) * I_ * rng.uniform(.65, 1.25, len(P)); d = flow_h(P, N); parts['headFur'] = strands(P, N, w, d + N * .35, L, 3, lambda p, q, s: q + np.array([0, -.22, 0]) * np.minimum(L / .02, 1.4)[:, None] - N * .10, .0011 + .0006 * wh, C, clump=.28, clump_n=5200, root_dark=.78, tip=1.14, even=.5)
    # the mane behind the neck
    def md(c, N, w): x, y, z = face_xy(c); return ss(-.095, -.115, z) * ss(-.075, -.045, y) * ss(.085, .06, y) * (EARM(c * np.where(c[:, :1] < 0, np.array([-1., 1, 1]), 1)) < .02)
    BACK = EYE[2] - .128 * I_                  # the long hair stays behind the ears
    P, N, w = roots(v2, N2, f2h, w2, 21000, md); w = w * 0; w[:, bi['head']] = .55; w[:, bi['neck']] = .45; sg = X_(P); ph = rng.uniform(0, 6.28, len(P)); lk = nz(P, 46, 61) * 6.28; L = rng.uniform(.17, .32, len(P)) * (.8 + .4 * nz(P, 60, 62)); C = mix(np.tile(col('#20100a'), (len(P), 1)), col('#4e2d1a'), rng.random(len(P)) ** 1.8)
    parts['mane'] = strands(P, N, w, N * .6 + np.array([0, -.70, -.35]), L, 14, lambda p, q, s: q + np.array([0, -.42, 0]) + (np.array([-.05, 0, -.07]) * np.concatenate([sg, 0 * sg, 0 * sg + 1], 1)) * (1 - s) + (.12 + .34 * s) * np.stack([np.sin(p[:, 1] * 46 + lk * 2.2), 0 * ph, .7 * np.cos(p[:, 1] * 41 + lk * 1.7)], 1) + np.concatenate([sg * (.20 * s * s + .34 * ss(.30, .05, s)), 0 * sg, 0 * sg - .06 * s * s], 1) + np.array([0, 0, -1.]) * (.80 * ss(BACK, BACK + .014, p[:, 2]) * ss(.045, .065, np.abs(p[:, 0])))[:, None], .0019, C, clump=.66, clump_n=330, root_dark=.7, tip=1.15, flat=.5, lock=.5)
    # brows
    def bd(c, N, w): x, y, z = face_xy(c); q = y - bro(x); return ss(.0068, .0030, np.abs(q) * (1 + .8 * ss(.036, .056, x))) * ss(.007, .014, x) * ss(.060, .050, x) * ss(-.05, -.02, z)
    P, N, w = roots(v2, N2, f2h, w2, 9000, bd); x, y, z = face_xy(P); d = X_(P) * np.array([1., 0, 0]) + up * (.75 * ss(.035, .012, x) - .25 * ss(.03, .055, x))[:, None]; brows = strands(P, N, w, tang(d, N) + N * .42, .0125 * I_ * rng.uniform(.75, 1.15, len(P)), 4, lambda p, q, s: q - N * .20, .00055, mix(np.tile(col('#4a2a16'), (len(P), 1)), col('#7a4a26'), rng.random(len(P)) ** 2), root_dark=.85, tip=1.5)
    parts['hair'] = brows; parts['lash'], parts['wet'] = eye_rim(); say('eye opening %.1f x %.1f mm, eyeball %.1f' % eye_rim.info)
else:
    white, grey = col('#cbc2b4'), col('#6f675e'); hc = lambda n, g=.35: mix(np.tile(white, (n, 1)), grey, rng.random(n) ** 2 * g * 2)
    def bdens(c, N, w):
        x, y, z = face_xy(c); jaw = ss(.10, -.25, (y - (my + .012 + .62 * np.maximum(x - .028, 0))) / .02); mo = el(x, y, 0, my - .002, .028, .0095); return np.maximum(jaw * ss(-.135, -.115, y + .25 * np.minimum(z, 0) * -1), .0) * ss(.95, 1.25, mo) * ss(-.105, -.085, z) * ss(-.3, .0, N[:, 2] + .35 * np.abs(N[:, 0]) + .15)
    P, N, w = roots(v2, N2, f2h, w2, 40000, bdens); x, y, z = face_xy(P); w = w * 0; w[:, bi['head']] = .6; w[:, bi['jaw']] = .4; ce = ss(.055, .0, x); low = ss(my + .01, my - .035, y); L = (.040 + .215 * ce * low + .085 * low * (1 - ce) + .030 * ce) * rng.uniform(.62, 1.12, len(P)); ph = rng.uniform(0, 6.28, len(P)); sg = X_(P)
    beard = strands(P, N, w, N * .75 + np.array([0, -.75, .12]), L, 8, lambda p, q, s: q + np.array([0, -.52, .035 * (1 - s)]) - .22 * np.stack([p[:, 0] * 4.5 * s, 0 * ph, 0 * ph], 1) + .15 * np.stack([np.sin(p[:, 1] * 62 + ph * .22), 0 * ph, .7 * np.cos(p[:, 1] * 57 + ph * .22)], 1),   .00080, hc(len(P), .30), clump=.62, clump_n=620, root_dark=.74, tip=1.08, even=.4, flat=.45, lock=.42)
    def mdens(c, N, w): x, y, z = face_xy(c); q = y - (my + .0115 - .10 * np.maximum(x - .006, 0) - 6 * np.maximum(x - .02, 0) ** 2); return ss(.0075, .0045, np.abs(q)) * ss(.040, .030, x) * ss(-.05, -.02, z)
    P, N, w = roots(v2, N2, f2h, w2, 14000, mdens); x, y, z = face_xy(P); w = w * 0; w[:, bi['head']] = 1; ph = rng.uniform(0, 6.28, len(P)); sg = X_(P); L = (.032 + .038 * ss(.0, .022, x)) * rng.uniform(.7, 1.15, len(P)); mous = strands(P, N, w, N * .75 + sg * np.array([.85, 0, 0]) + np.array([0, -.25, 0]), L, 8, lambda p, q, s: q + np.array([0, -.30, -.02]) + sg * np.array([.16 * (1 - s), 0, 0]) + .08 * np.stack([np.sin(p[:, 1] * 80 + ph * .2), 0 * ph, 0 * ph], 1), .00066, hc(len(P), .22), clump=.55, clump_n=190, root_dark=.76, tip=1.08, flat=.4, lock=.38)
    # scalp hair swept up into the jata
    TOP = np.array([0, v2[f2h].max((0, 1))[1] - .004, EYE[2] - .105]); 
    def sdens(c, N, w): x, y, z = face_xy(c); hl = .070 - .022 * ss(.02, .055, x) - .9 * np.maximum(x - .052, 0) * 1.6; return ss(-.004, .006, y - np.where(z > -.085, hl, -.055)) * np.where((x > .0745) & (y < .012), 0, 1)
    P, N, w = roots(v2, N2, f2h, w2, 38000, sdens); w = w * 0; w[:, bi['head']] = 1; go = TOP - P; L = np.linalg.norm(go, axis=1) * 1.22 + .006
    from scipy.spatial import cKDTree; ih = np.unique(f2h); SK = cKDTree(v2[ih]); hgt = rng.uniform(.0015, .0065, len(P)); dl = L / 13
    def over(p, q, s): i = ih[SK.query(p)[1]]; n_ = N2[i]; e = np.einsum('ij,ij->i', p - v2[i], n_); go_ = nrm(TOP + np.array([0, .006, 0]) - p); return nrm(go_ - n_ * np.einsum('ij,ij->i', go_, n_)[:, None]) + n_ * np.clip((hgt * min(1, .25 + s * 3) - e) / dl, -.5, .9)[:, None] 
    scalp = strands(P, N, w, tang(go, N) + N * .3, L, 13, over, .00088, hc(len(P), .32), clump=.38, clump_n=620, root_dark=.80, tip=1.0, flat=.2, lock=.40, surf=lambda q: N2[ih[SK.query(q)[1]]])
    # coiled bun
    n = 24000; tu = 2.55; u0 = rng.random(n) ** .8; r = lambda u: .047 - .024 * u; cy = lambda u: TOP[1] - .004 + .062 * u; tr = .0200; ta = rng.uniform(0, 6.28, n); rr = tr * np.sqrt(rng.uniform(.72, 1.1, n)); pts = []
    for i in range(9):
        u = np.clip(u0 + (i / 8) * .22, 0, 1.04); a = u * tu * 6.2832; c = np.stack([np.cos(a) * r(u), cy(u), TOP[2] - .004 + np.sin(a) * r(u)], 1); o = np.stack([np.cos(a), 0 * a, np.sin(a)], 1); g = ta + u * 5; k = rr * (1 - .35 * u); pts.append(c + o * (np.cos(g) * k)[:, None] + up * (np.sin(g) * k)[:, None])
    Q = np.stack(pts, 1); ctr = np.stack([0 * u0, cy(u0), 0 * u0 + TOP[2] - .004], 1); wb = np.zeros((n, len(names))); wb[:, bi['head']] = 1; i_ = [0]
    def along(p, q, s): i_[0] += 1; return Q[:, i_[0]] - p
    Nb = nrm(Q[:, 0] - ctr + up * .3); bun = strands(Q[:, 0], Nb, wb, Q[:, 1] - Q[:, 0], np.linalg.norm(np.diff(Q, axis=1), axis=2).sum(1), 8, along, .0009, hc(n, .32) * (.66 + .40 * ss(-1, .8, np.sin(ta + u0 * 5)))[:, None], root_dark=.8, tip=.9, flat=.5)
    def bd(c, N, w): x, y, z = face_xy(c); q = y - (.0215 + .0085 * np.sin(np.clip((x - .008) / .044, 0, 1) * 2.5)); return ss(.0066, .0036, np.abs(q)) * ss(.007, .012, x) * ss(.056, .046, x) * ss(-.05, -.02, z)
    P, N, w = roots(v2, N2, f2h, w2, 1500, bd); x, y, z = face_xy(P); d = X_(P) * np.array([1., 0, 0]) + up * (.55 * ss(.035, .012, x) - .35 * ss(.03, .055, x))[:, None]; brows = strands(P, N, w, tang(d, N) + N * .55, .0155 * I_ * rng.uniform(.6, 1.3, len(P)), 4, lambda p, q, s: q - N * .10 + np.array([0, -.14, 0]), .00085, hc(len(P), .6), root_dark=.7, tip=1.05, clump=.35, clump_n=140)
    parts['hair'] = join(beard, mous, scalp, bun, brows); parts['lash'], parts['wet'] = eye_rim(); say('eye opening %.1f x %.1f mm, eyeball %.1f' % eye_rim.info)
# ------------------------------------------------ write
ev = h.part('helper-l-eye')[0]; ER = float((ev[:, 1].max() - ev[:, 1].min()) / 2); EC = (ev.max(0) + ev.min(0)) / 2
fr = lambda a: [round(float(x), 5) for x in a]; lm = {'eye': fr([EC[0], EC[1], ev[:, 2].max() - ER]), 'eyeR': ER, 'mouth': fr(MO), 'nose': fr(K['nose']), 'top': float(v2[:, 1].max()), 'iod': float(K['iod'])}
hand = {}
for s, x in (('L', 1), ('R', -1)): d = nrm(bpos[bi['f31' + s]] - bpos[bi['hand' + s]]); ac = bpos[bi['f21' + s]] - bpos[bi['f51' + s]]; hand[s] = {'d': fr(d), 'n': fr(nrm(np.cross(d, ac)) * x)}
np.savez_compressed(f'{OUT}/{WHO}_bind.npz', v=v1, f=f1, n=N1, w=w1, names=np.array(names), bpos=bpos)

for k in ('bodyFur', 'mane'): 
    if k in parts: parts[k]['m'] = None
save(OUT, WHO, parts, {'bones': [[b[0], b[1], fr(p)] for b, p in zip(bones, bpos)], 'lm': lm, 'hand': hand, 'tips': {k: fr(p) for k, p in TIP.items()}}); say('done')
