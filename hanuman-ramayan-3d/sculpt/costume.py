"""python sculpt/costume.py hanuman|valmiki <dir>: skinned cloth and ornaments that lie on the body. Original designs."""
import sys, time, json, numpy as np, scipy.sparse as sp; from scipy.spatial import cKDTree; from sdf import save, F
import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
WHO, OUT = sys.argv[1], sys.argv[2]; T0 = time.time(); HAN = WHO == 'hanuman'; Z = np.load(f'{OUT}/{WHO}_bind.npz'); v, f, n, w, names, bpos = [Z[k] for k in ('v', 'f', 'n', 'w', 'names', 'bpos')]; bi = {a: i for i, a in enumerate(names)}; J = lambda k: bpos[bi[k]]; CL = np.load(f'{OUT}/{WHO}_cloth.npz'); LM = json.load(open(f'{OUT}/{WHO}.json'))['lm']
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); nrm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9); A3 = lambda *a: np.array(a, float)
exec(open(__file__.replace('costume.py', 'build.py')).read().split('#cc>')[1].split('#<cc')[0])
tris = lambda q: np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); bvh = lambda p, q: BVHTree.FromPolygons([Vector(x) for x in p], tris(q).tolist())
BODY = bvh(v, f); KD = cKDTree(v); CV, CF = (CL['dhoti_v'], CL['dhoti_f']); CLOTH = bvh(CV, CF)
def cast(c, d, R=.5, T=BODY): d = nrm(np.asarray(d, float)); h = T.ray_cast(Vector(c + d * R), Vector(-d), R); return (np.array(h[0]), np.array(h[1])) if h[0] else (c + d * .03, d)
def bw(P, k=8, only=None):
    d, i = KD.query(P, k=k); a = 1 / np.maximum(d, 1e-4) ** 2; W = (w[i] * (a / a.sum(1, keepdims=True))[..., None]).sum(1)
    if only: m = np.zeros(len(names)); m[[bi[x] for x in only]] = 1; W = W * m; W = np.where(W.sum(1, keepdims=True) > 1e-4, W, m / m.sum())
    return W / W.sum(1, keepdims=True)
def vn(p, q):
    a = np.cross(p[q[:, 2]] - p[q[:, 0]], p[q[:, 3]] - p[q[:, 1]]); N = np.zeros_like(p); [np.add.at(N, q[:, k], a) for k in range(4)]; return nrm(N)
G = {}
def add(m, p, N, t, uv, W, c=None): G.setdefault(m, []).append((p, N, t, uv if uv is not None else np.zeros((len(p), 2)), W, c if c is not None else np.ones((len(p), 3))))
# ---------------------------------------------------------------- building blocks
def rigid(P): return np.repeat(bw(np.atleast_2d(P).mean(0, keepdims=True), 24), len(P), 0)
_a = np.arange(10) / 10 * 2 * np.pi; _b = np.linspace(0, np.pi, 7); SP = np.array([[np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)] for b in _b for a in _a]); SQ = np.array([[j * 10 + i, j * 10 + (i + 1) % 10, (j + 1) * 10 + (i + 1) % 10, (j + 1) * 10 + i] for j in range(6) for i in range(10)])
def ball(m, P, r, W=None, sc=None):
    P = np.atleast_2d(P); r = np.broadcast_to(r, len(P)); W = bw(P, 12) if W is None else W; k = len(SP); S = SP if sc is None else SP * sc; X = (P[:, None] + S[None] * r[:, None, None]).reshape(-1, 3); N = np.tile(nrm(SP / (1 if sc is None else sc)), (len(P), 1)); add(m, X, N, (tris(SQ)[None] + (np.arange(len(P)) * k)[:, None, None]).reshape(-1, 3), None, np.repeat(W, k, 0))
def frame(d, up): z = nrm(d); x = nrm(np.cross(up, z)); return x, np.cross(z, x), z
def leaf(m, P, nn, down, W_, H_, dep, W=None, n_=(9, 12), tip=.62, uv0=0):
    """domed leaf plate: root at P, grows along 'down', faces nn"""
    y = nrm(down); z = nrm(nn - y * (nn @ y)); x = np.cross(y, z); U, V_ = np.meshgrid(np.linspace(-1, 1, n_[0]), np.linspace(0, 1, n_[1])); wv = np.sin(np.pi * np.clip(V_ * .96 + .04, 0, 1) ** tip) ** .8; X = P + (U * wv * W_ * .5)[..., None] * x + (V_ * H_)[..., None] * y + (dep * (1 - U ** 2) * np.sin(np.pi * np.clip(V_ * .94 + .05, 0, 1)) + .0015)[..., None] * z; p = X.reshape(-1, 3); i = np.arange(n_[1] - 1)[:, None] * n_[0]; j = np.arange(n_[0] - 1)[None]; q = np.stack([i + j, i + j + 1, i + j + 1 + n_[0], i + j + n_[0]], -1).reshape(-1, 4); N = vn(p, q); s = np.sign((N @ z).mean()); N *= s; t = tris(q) if s > 0 else tris(q)[:, ::-1]; add(m, p, N, t, np.stack([(U * wv + 1) / 2, V_], -1).reshape(-1, 2), rigid(p) if W is None else np.repeat(W[None], len(p), 0))
def sheet(m, X, N, rep, W=None, closed=True, thick=.004, vflip=False):
    """grid (rows, cols, 3) -> plate with folded edges"""
    R_, C_ = X.shape[:2]; X = np.concatenate([X[:1] - N[:1] * thick, X, X[-1:] - N[-1:] * thick]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X[1:-1], axis=0), axis=-1).mean(1))]; s = np.r_[0, s / s[-1], 1]; R2 = R_ + 2
    if closed: X = np.concatenate([X, X[:, :1]], 1); C_ += 1
    p = X.reshape(-1, 3); i = np.arange(R2 - 1)[:, None] * C_; j = np.arange(C_ - 1)[None]; q = np.stack([i + j, i + j + 1, i + j + 1 + C_, i + j + C_], -1).reshape(-1, 4); NN = vn(p, q); N2 = np.concatenate([N[:1], N, N[-1:]]); N2 = np.concatenate([N2, N2[:, :1]], 1) if closed else N2; sg = np.sign((NN * N2.reshape(-1, 3)).sum(1).mean()); NN *= sg
    if closed: k = NN.reshape(R2, C_, 3); k[:, 0] = k[:, -1] = nrm(k[:, 0] + k[:, -1])
    uv = np.stack(np.broadcast_arrays(np.linspace(0, rep, C_)[None], (1 - s if not vflip else s)[:, None]), -1).reshape(-1, 2); add(m, p, NN, tris(q) if sg > 0 else tris(q)[:, ::-1], uv, bw(p, 10) if W is None else np.repeat(W[None], len(p), 0))
def tube(m, P, r, W=None, closed=False, k=8):
    T = nrm(np.roll(P, -1, 0) - np.roll(P, 1, 0) if closed else np.gradient(P, axis=0)); a = np.cross(T, [0, 1, .01]); a = nrm(a); b = np.cross(T, a); th = np.arange(k) / k * 2 * np.pi; O = a[:, None] * np.cos(th)[None, :, None] + b[:, None] * np.sin(th)[None, :, None]; p = (P[:, None] + O * r).reshape(-1, 3); M = len(P); i = (np.arange(M if closed else M - 1))[:, None] * k; i2 = ((np.arange(M if closed else M - 1) + 1) % M)[:, None] * k; j = np.arange(k)[None]; j2 = (j + 1) % k; q = np.stack([i + j, i + j2, i2 + j2, i2 + j], -1).reshape(-1, 4); N = O.reshape(-1, 3); s = np.sign((vn(p, q) * N).sum(1).mean()); add(m, p, N, tris(q) if s > 0 else tris(q)[:, ::-1], np.stack(np.broadcast_arrays(np.arange(M)[:, None] * .1, th[None] / 6.2832), -1).reshape(-1, 2), np.repeat(bw(P, 10) if W is None else np.repeat(W[None], M, 0), k, 0))
def resample(P, step): d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; k = max(int(d[-1] / step), 2); s = np.linspace(0, d[-1], k); return np.stack([np.interp(s, d, P[:, i]) for i in range(3)], 1)
def smooth(X, it, closed=True):
    for _ in range(it): a = (np.roll(X, 1, 1) + np.roll(X, -1, 1)) / 2 if closed else np.concatenate([X[:, :1], (X[:, :-2] + X[:, 2:]) / 2, X[:, -1:]], 1); b = np.concatenate([X[:1], (X[:-2] + X[2:]) / 2, X[-1:]]); X = X * .4 + a * .35 + b * .25
    return X
def gem(P, nn, r, kind, W=None, sc=1.0, up=(0, 1, 0)):
    """cabochon in a gold bezel"""
    x, y, z = frame(nn, A3(*up)); W = bw(np.atleast_2d(P), 12)[0] if W is None else W; S = SP[:, 0:1] * x * r + SP[:, 1:2] * y * r * sc + SP[:, 2:3] * z * r * .62; N = nrm(SP[:, 0:1] * x + SP[:, 1:2] * y / sc + SP[:, 2:3] * z / .62); add('gem' + kind, P + S, N, tris(SQ), None, np.repeat(W[None], len(SP), 0)); th = np.linspace(0, 2 * np.pi, 22)[:-1]; tube('goldPlain', P + np.cos(th)[:, None] * x * r * 1.10 + np.sin(th)[:, None] * y * r * sc * 1.10 + z * r * .05, r * .17, W, True, 6)
def disc(P, nn, r, kind, W=None, pearls=True):
    """medallion with a lotus relief"""
    x, y, z = frame(nn, A3(0, 1, 0)); W = bw(np.atleast_2d(P), 12)[0] if W is None else W; th = np.linspace(0, 2 * np.pi, 41); rr = np.array([0, .2, .4, .6, .78, .9, 1.0, 1.0]); hh = np.array([.24, .24, .20, .16, .14, .18, .10, -.12]) * r; p = (P + (rr[:, None] * np.cos(th)[None])[..., None] * x * r + (rr[:, None] * np.sin(th)[None])[..., None] * y * r + hh[:, None, None] * z).reshape(-1, 3); i = np.arange(7)[:, None] * 41; j = np.arange(40)[None]; q = np.stack([i + j, i + 41 + j, i + 42 + j, i + j + 1], -1).reshape(-1, 4); N = vn(p, q); N[:41] = z; s = np.sign((N @ z).mean()); add('goldDisc', p, N * s, tris(q) if s > 0 else tris(q)[:, ::-1], np.stack([.5 + .5 * rr[:, None] * np.cos(th)[None], .5 + .5 * rr[:, None] * np.sin(th)[None]], -1).reshape(-1, 2), np.repeat(W[None], len(p), 0)); gem(P + z * r * .22, nn, r * .36, kind, W)
    if pearls: a = np.arange(22) / 22 * 2 * np.pi; ball('pearl', P + (np.cos(a)[:, None] * x + np.sin(a)[:, None] * y) * r * 1.08 + z * r * .06, r * .105, np.repeat(W[None], 22, 0))
# ---------------------------------------------------------------- cloth
for g in [k[:-2] for k in CL if k.endswith('_v')]:
    p, q, uv = CL[g + '_v'], CL[g + '_f'], CL[g + '_uv']; 
    fuv = uv[q].copy(); rp = np.where(p[q].mean(1)[:, 1] < .93, 3., 5.)[:, None] if (g == 'dhoti' and HAN) else None
    if rp is not None: fuv[..., 0] *= rp / np.where(CL['dhoti_y0'][q] < .93, 3., 5.)
    du = fuv[..., 0] - fuv[:, :1, 0]; per = {'dhoti': np.where(p[q].mean(1)[:, 1] < .93, 3, 5) if HAN else np.full(len(q), 5), 'shawl': np.full(len(q), 6)}[g][:, None]; fuv[..., 0] -= np.round(du / per) * per
    A = sp.csr_matrix((np.ones(8 * len(q)), (np.r_[q.ravel(), np.roll(q, -1, 1).ravel()], np.r_[np.roll(q, -1, 1).ravel(), q.ravel()])), (len(p), len(p))); A.data[:] = 1; A = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A; N = vn(p, q); tn = np.sign(np.einsum('ij,ij->i', N, p - A3(0, 0, -.0) * 1 - np.stack([0 * p[:, 0], p[:, 1], 0 * p[:, 0]], 1)).mean()); N *= tn; s = p.copy()
    for _ in range(3 if g == 'shawl' else 6): s = A @ s
    cv = np.einsum('ij,ij->i', s - p, N); cv = A @ (A @ cv); shade = 1 - .62 * ss(.0, .0032, cv) + .16 * ss(0, -.003, cv)
    if g == 'dhoti':
        x, y = p[:, 0], p[:, 1]; W = np.zeros((len(p), len(names))); hh = ss(J('legL')[1] - .24, J('legL')[1] - .02, y); kn = ss(J('shinL')[1] - .07, J('shinL')[1] + .07, y); L_ = ss(-.012, .012, x) if HAN else ss(-.11, .11, x); W[:, bi['hips']] = hh
        for s_, l in (('L', L_), ('R', 1 - L_)): W[:, bi['leg' + s_]] = (1 - hh) * l * kn; W[:, bi['shin' + s_]] = (1 - hh) * l * (1 - kn)
    else: W = bw(p, 30)
    K = np.concatenate([q.reshape(-1, 1), np.round(fuv.reshape(-1, 2) * 20000)], 1).astype(np.int64); u, ix, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); k = u[:, 0]; t = inv.reshape(-1, 4); add(g, p[k], N[k], tris(t) if tn > 0 else tris(t)[:, ::-1], fuv.reshape(-1, 2)[ix], W[k], np.repeat(shade[k][:, None], 3, 1))
Ff = lambda x, y, off: (lambda h: h[0] + nrm(h[1] + A3(0, 0, .6)) * off)(cast(A3(x, y, 0), A3(0, 0, 1)))          # point on the chest, seen from the front
Fb = lambda x, y, off: (lambda h: h[0] + nrm(h[1] + A3(0, 0, -.6)) * off)(cast(A3(x, y, 0), A3(0, 0, -1)))
def limb_ring(a, b, t, half, off, rows, rep, mat, prof=None):
    """band around a limb between two joints"""
    S, E = J(a), J(b); ax = nrm(E - S); x, y, _ = frame(ax, A3(0, 0, 1)); th = np.arange(56) / 56 * 2 * np.pi; X = np.zeros((rows, 56, 3)); N = X.copy(); c0 = S + (E - S) * t
    for r_ in range(rows):
        c = c0 + ax * half * (r_ / (rows - 1) * 2 - 1); rad = np.array([np.linalg.norm(cast(c, x * np.cos(k) + y * np.sin(k), .12)[0] - c) for k in th]); rad = np.minimum(rad, np.median(rad) * 1.35)
        for _ in range(8): rad = .5 * rad + .25 * (np.roll(rad, 1) + np.roll(rad, -1))
        d = np.cos(th)[:, None] * x + np.sin(th)[:, None] * y; X[r_] = c + d * (rad + off + (prof[r_] if prof is not None else 0))[:, None]; N[r_] = d
    sheet(mat, X, N, rep); return c0, ax, X, N
if HAN:
    # ---- broad collar: scroll band, gem row, lotus leaves
    C = A3(0, J('neck')[1] - .135, J('neck')[2] + .015); th = np.arange(144) / 144 * 2 * np.pi; fr = .5 + .5 * np.cos(th); sd = np.sin(th) ** 2; fz_ = ss(.55, 1, fr); e0 = np.radians((62 - 6 * (1 - fr)) * (1 - fz_) + 27 * fz_); e1 = np.radians(-8 * fr ** 1.5 + 34 * (1 - fr) + 26 * sd * (1 - .3 * fr)); R_ = 12; X = np.zeros((R_, 144, 3)); N = X.copy()
    for j in range(R_):
        e = e0 + (e1 - e0) * j / (R_ - 1)
        for i in range(144): d = A3(np.sin(th[i]) * np.cos(e[i]), np.sin(e[i]), np.cos(th[i]) * np.cos(e[i])); X[j, i] = cast(C, d, .45)[0]
    X0 = X.copy(); X = smooth(X, 14); rd = nrm(X - C); X = np.where(((X - X0) * rd).sum(-1, keepdims=True) < 0, X0 * .7 + X * .3, X); X = smooth(X, 4); X += nrm(X - C) * .011; q = np.gradient(X, axis=1), np.gradient(X, axis=0); N = nrm(np.cross(q[0], q[1])); N *= np.sign((N * (X - C)).sum(-1, keepdims=True)); sheet('goldCollar', X, N, 9, thick=.007)
    edge, en = X[-1], N[-1]; dn = nrm(X[-1] - X[-2]); ball('pearl', resample(np.r_[X[0], X[0][:1]] + np.r_[N[0], N[0][:1]] * .002, .0078), .0035); ball('goldPlain', resample(np.r_[X[-1], X[-1][:1]] + np.r_[en, en[:1]] * .002, .0092), .0042)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.r_[edge, edge[:1]], axis=0), axis=1))]; nl = 34
    for k in range(nl):
        s = (k + .0) / nl * d[-1]; i = int(np.searchsorted(d, s)) % 144; a = th[i]; fz = .5 + .5 * np.cos(a); P, nn, D = edge[i], nrm(smooth(N, 3)[-1][i]), dn[i]; H_ = .030 + .016 * fz ** 2; h = cast(P + D * H_ - nn * .05, nn, .3)[0]; D2 = nrm((h + nn * .009) - P); leaf('goldLeaf', P - D2 * .004, nn, D2, .0262, H_, .0045); gem(P + D2 * H_ * .40 + nn * .0062, nn, .0040, 'R' if k % 2 else 'G', sc=1.5)
        if fz > .66: ball('pearl', P + D2 * (H_ + .003) + nn * .004, .0036)
    # ---- long necklaces on the chest
    def haar(x0, ytop, ybot, p=1.0, off=.008, M=90):
        t = np.linspace(-1, 1, M); return np.array([Ff(x0 * np.sin(k * np.pi / 2) ** 1 if abs(k) < 1 else x0 * k, ytop - (ytop - ybot) * np.cos(k * np.pi / 2) ** p, off) for k in t])
    yt = J('neck')[1] - .075; 
    for x0, yb, r, m1, m2, off in ((.128, yt - .300, .0056, 'goldPlain', 'pearl', .009), (.118, yt - .268, .0044, 'pearl', 'pearl', .008)):
        Q_ = resample(smooth(haar(x0, yt, yb, .95, off)[None], 6, False)[0], r * 2.06); k = np.arange(len(Q_)) % 5 == 0; ball(m1, Q_[~k], r); ball(m2, Q_[k], r * 1.18)
        if m1 == 'goldPlain': pb = Q_[np.argmin(Q_[:, 1])]; disc(Ff(0, pb[1] - .030, .013), A3(0, .05, 1), .031, 'R'); leaf('goldLeaf', Ff(0, pb[1] - .060, .010), A3(0, 0, 1), A3(0, -1, 0), .024, .040, .005); gem(Ff(0, pb[1] - .076, .016), A3(0, 0, 1), .0048, 'G', sc=1.5); ball('pearl', Ff(0, pb[1] - .104, .007), .0050)
    # ---- yajnopavit
    a = A3(.105, J('neck')[1] - .060, 0); b = A3(-.172, J('spine')[1] + .015, 0); 
    for o in (0, .0075): fpt = np.array([Ff(*(a + (b - a) * s + A3(-.030, -.030, 0) * np.sin(np.pi * s) + A3(o, -o * .3, 0))[:2], .0055) for s in np.linspace(0, 1, 60)]); bpt = np.array([Fb(*(b + (a - b) * s + A3(o, 0, 0))[:2], .0055) for s in np.linspace(0, 1, 60)]); P = smooth(np.r_[fpt, bpt][None], 3)[0]; q_ = P - C; el_ = np.arctan2(q_[:, 1], np.hypot(q_[:, 0], q_[:, 2])); lo_ = np.interp(np.arctan2(q_[:, 0], q_[:, 2]) % (2 * np.pi), np.linspace(0, 2 * np.pi, 145), np.r_[e1, e1[:1]]); P = P - nrm(q_) * (.030 * ss(.02, .14, el_ - lo_))[:, None]; tube('thread', resample(np.r_[P, P[:1]], .006), .0023, closed=True, k=6)
    # ---- belt over the cloth
    WH = np.zeros(len(names)); WH[bi['hips']] = 1; cz = J('hips')[2] + .035; th = np.arange(120) / 120 * 2 * np.pi; yB = 1.137; rad = np.max([[np.linalg.norm((cast(A3(0, y, cz), A3(np.sin(k), 0, np.cos(k)), .45, T)[0] - A3(0, y, cz))[[0, 2]]) for k in th] for y in (yB - .03, yB, yB + .025) for T in (BODY, CLOTH)], 0)
    def girth(ys, Ts): r = np.max([[np.linalg.norm((cast(A3(0, y, cz), A3(np.sin(k), 0, np.cos(k)), .45, T)[0] - A3(0, y, cz))[[0, 2]]) for k in th] for y in ys for T in Ts], 0); return r
    RT, RB = girth((yB + .034,), (BODY,)), girth((yB - .030,), (BODY, CLOTH))
    for _ in range(30): rad, RT, RB = [.5 * r + .25 * (np.roll(r, 1) + np.roll(r, -1)) for r in (rad, RT, RB)]
    RB = RB + .007; RT = np.minimum(RT + .002, RB); rad = .5 * (RT + RB); rat = lambda y: RB + (RT - RB) * np.clip((y - yB + .030) / .064, 0, 1)
    ring = lambda y, o: np.stack([np.sin(th) * (rat(y) + o), np.full(120, y) + .012 * (1 - np.cos(th)) * .5, cz + np.cos(th) * (rat(y) + o)], 1); rows = [(-.034, .004), (-.031, .011), (-.022, .0095), (0, .0115), (.022, .0095), (.031, .011), (.034, .004)]; X = np.stack([ring(yB - a, o + .004) for a, o in rows]); N = np.repeat(np.stack([np.sin(th), 0 * th, np.cos(th)], 1)[None], 7, 0); sheet('goldBand', X, N, 12, WH, thick=.01)
    for y in (yB + .036, yB - .036): Q_ = resample(np.r_[ring(y, .010), ring(y, .010)[:1]], .0100); ball('goldPlain', Q_, .0047, np.repeat(WH[None], len(Q_), 0))
    for k in range(-3, 4):
        if k: i = (k * 9) % 120; gem(ring(yB, .0185)[i], A3(np.sin(th[i]), 0, np.cos(th[i])), .0095, 'G' if k % 2 else 'R', WH, 1.0)
    fz = ring(yB, .018)[0]; disc(fz + A3(0, 0, .012), A3(0, 0, 1), .046, 'G', WH)
    # ---- hip sash with a knot, and the pleated front panel
    yS = yB - .004; A_ = 150; V_ = 26; th = np.arange(A_) / A_ * 2 * np.pi; X = np.zeros((V_, A_, 3)); N = X.copy(); dep = .085 + .125 * (.5 - .5 * np.cos(th - .9)) ** 1.5; cw = lambda y: np.array([0, y, np.interp(y, [.85, 1.1], [J('hips')[2] + .03, cz])])
    for i, a in enumerate(th):
        for j in range(V_):
            s = j / (V_ - 1); y = yS - dep[i] * s; c = cw(y); d = A3(np.sin(a), 0, np.cos(a)); X[j, i] = cast(c, d, .45, CLOTH)[0]; N[j, i] = d
    R0 = np.linalg.norm((X - np.stack([cw(y) for y in X[:, 0, 1]])[:, None])[..., [0, 2]], axis=-1); R0 = np.maximum(R0, .5 * (np.roll(R0, 3, 1) + np.roll(R0, -3, 1)))
    for _ in range(14): R0 = .4 * R0 + .3 * (np.roll(R0, 1, 1) + np.roll(R0, -1, 1))
    R0 = np.maximum.accumulate(R0, 0); s = np.linspace(0, 1, V_)[:, None]; fold = .0075 * (1 - .55 * s ** 3) * np.sin((s * 3.4 + .30 * np.sin(th[None] - .9)) * 2 * np.pi + .5 * np.sin(3 * th[None])) + .0030 * np.sin(s * 47 + 2 * np.cos(th[None])); R1 = R0 + .012 + fold * ss(0, .12, s); X = np.stack([np.sin(th)[None] * R1, yS - dep[None] * s, np.array([cw(y)[2] for y in (yS - dep[None] * s).ravel()]).reshape(V_, A_) + np.cos(th)[None] * R1], -1)
    def cloth(m, X, uv, W, closed, base_):
        C_ = X.shape[1]; R_ = X.shape[0]; X = np.concatenate([X, X[:, :1]], 1) if closed else X; C2 = X.shape[1]; p = X.reshape(-1, 3); i = np.arange(R_ - 1)[:, None] * C2; j = np.arange(C2 - 1)[None]; q = np.stack([i + j, i + C2 + j, i + C2 + 1 + j, i + j + 1], -1).reshape(-1, 4); NN = vn(p, q); sg = np.sign((NN * (p - base_(p))).sum(1).mean()); NN *= sg; P2 = X.copy()
        for _ in range(4): P2[1:-1] = .5 * P2[1:-1] + .25 * (P2[2:] + P2[:-2]); P2[:, 1:-1] = .5 * P2[:, 1:-1] + .25 * (P2[:, 2:] + P2[:, :-2])
        cv = ((P2 - X).reshape(-1, 3) * NN).sum(1); sh = 1 - .62 * ss(0, .0028, cv) + .15 * ss(0, -.0028, cv); add(m, p, NN, tris(q) if sg > 0 else tris(q)[:, ::-1], uv.reshape(-1, 2), W(p), np.repeat(sh[:, None], 3, 1))
    def hipW(p): W = np.zeros((len(p), len(names))); hh = ss(.80, 1.02, p[:, 1]) * .75 + .25 * ss(.95, 1.08, p[:, 1]); l = ss(-.10, .10, p[:, 0]); W[:, bi['hips']] = hh; W[:, bi['legL']] = (1 - hh) * l; W[:, bi['legR']] = (1 - hh) * (1 - l); return W
    axis = lambda p: np.stack([0 * p[:, 0], p[:, 1], np.interp(p[:, 1], [.85, 1.1], [J('hips')[2] + .03, cz])], 1)
    th2 = np.r_[th, 2 * np.pi]; cloth('sashH', X, np.stack(np.broadcast_arrays(th2[None] / 6.2832 * 5, np.r_[dep, dep[:1]][None] * (1 - s)), -1), hipW, True, axis)
    L_ = 60; C_ = 41; yy = np.linspace(yB - .010, .600, L_); xx = np.linspace(-1, 1, C_); zf = np.array([max(cast(A3(x, y, 0), A3(0, 0, 1), .5, CLOTH)[0][2] for x in np.linspace(-.095, .095, 13)) for y in yy]); zf = np.maximum(zf, [max([np.array(h_)[2] for x in np.linspace(-.07, .07, 9) for h_ in [BVHTree.FromPolygons([Vector(q_) for q_ in G['sashH'][0][0]], G['sashH'][0][2].tolist()).ray_cast(Vector((x, y, .5)), Vector((0, 0, -1)), .5)[0]] if h_] or [0]) if y > yB - .24 else 0 for y in yy[:]]) if True else zf; zf = np.array([zf[max(0, i - 3):i + 4].max() for i in range(len(zf))]); zf[yy > yB - .17] = np.maximum(zf[yy > yB - .17], X[:, [0, 1, -1], 2].max() * .0 + zf[yy > yB - .17]) + .016; zf = np.convolve(np.r_[[zf[0]] * 6, zf, [zf[-1]] * 6], np.ones(13) / 13, 'valid'); t = np.linspace(0, 1, L_)[:, None]; hw = .058 + .030 * t; pl = .0085 * np.sin(xx[None] * np.pi * 4.5) * (1 - .25 * t) + .004 * np.sin(t * 9 + xx[None] * 2) * t
    zf = zf - .016 * ss(yB - .070, yB - .030, yy); X = np.stack([xx[None] * hw + .004 * np.sin(t * 7), np.broadcast_to(yy[:, None] - .016 * (1 - xx[None] ** 2) * t ** 4, (L_, C_)), zf[:, None] + .016 + pl - .030 * xx[None] ** 2 * (1 - .4 * t)], -1); cloth('patka', X, np.stack(np.broadcast_arrays((xx[None] + 1) / 2, (1 - t) * (yy[0] - yy[-1])), -1), lambda p: (lambda hh: np.stack([hh if n_ == 'hips' else (1 - hh) * .5 if n_ in ('legL', 'legR') else 0 * hh for n_ in names], 1))(ss(.62, 1.06, p[:, 1]) * .7 + .3), False, lambda p: p - A3(0, 0, 1))
    SM = [g_ for g_ in G['sashH']]; SB = BVHTree.FromPolygons([Vector(x) for x in SM[0][0]], SM[0][2].tolist())
    for sd_ in (-1, 1):
        for k, (a0, a1, dp) in enumerate(((.30, .80, .050), (.80, 1.34, .046), (1.34, 1.95, .040), (.30, 1.34, .086))):
            t = np.linspace(0, 1, 46); a = sd_ * (a0 + (a1 - a0) * t); yy_ = yB - .038 + .012 * (1 - np.cos(a)) * .5 - dp * np.sin(np.pi * t) ** .8; r_ = []
            for a_, y_ in zip(a, yy_): c_ = A3(0, y_, cz); dd_ = A3(np.sin(a_), 0, np.cos(a_)); hs = [T.ray_cast(Vector(c_ + dd_ * .45), Vector(-dd_), .45)[0] for T in (SB, CLOTH)]; r_.append(max([np.linalg.norm(np.array(h_) - c_) for h_ in hs if h_] or [.17]))
            r_ = np.array(r_); r_ = np.max([np.roll(np.pad(r_, 3, 'edge'), q)[3:-3] for q in (-2, -1, 0, 1, 2)], 0); r_ = np.convolve(np.pad(r_, 3, 'edge'), np.ones(7) / 7, 'valid') + .0052; P = np.stack([np.sin(a) * r_, yy_, cz + np.cos(a) * r_], 1); Q_ = resample(P, .0086); ball('pearl' if k < 3 else 'goldPlain', Q_, .0041, np.repeat(WH[None], len(Q_), 0))
    K0 = A3(.150, yB - .060, cz + .085)                      # knot on the left hip, two hanging ends
    for k, (ln, sx, tw) in enumerate(((.40, .012, 0), (.33, -.022, 1.3))):
        L_ = 44; C_ = 21; t = np.linspace(0, 1, L_)[:, None]; xx = np.linspace(-1, 1, C_)[None]; d0 = nrm(A3(.82, 0, .57)); sd = A3(-.57, 0, .82); wdt = .010 + .046 * ss(0, .45, t) + .010 * t; base_ = K0 + d0 * .030 + sd * sx; X = base_ + (xx * wdt)[..., None] * sd + ((.010 * np.sin(xx * np.pi * 2.2 + tw + t * 2) * ss(0, .3, t) + .034 * np.sin(np.clip(t, 0, 1) * np.pi * .55) + .010 * k))[..., None] * d0 + (-t * ln - .020 * xx * t)[..., None] * A3(0, 1, 0); cloth('ends', X, np.stack(np.broadcast_arrays(xx * wdt / .24, (1 - t) * ln), -1), hipW, False, lambda p: p - d0)
    kn = np.array([K0 + d0 * (.030 + .012 * np.cos(a) * 0) + sd * .020 * np.cos(a) + A3(0, .020 * np.sin(a), 0) for a in np.linspace(0, 2 * np.pi, 25)[:-1]]); G.setdefault('sashH', []); 
    u_, v_ = np.meshgrid(np.linspace(0, 2 * np.pi, 49), np.linspace(0, np.pi, 25)); gv = np.sin(u_ * 7 + v_ * 3.2 + .8 * np.sin(u_ * 2)); rk = (1 + .085 * gv * np.sin(v_) ** .7) * (1 - .16 * np.exp(-((v_ - np.pi / 2 - .35 * np.sin(u_)) / .16) ** 2)); P_ = np.stack([np.sin(v_) * np.cos(u_), np.cos(v_), np.sin(v_) * np.sin(u_)], -1); pk = K0 + d0 * (.026 + .019 * P_[..., 2:3] * rk[..., None]) + sd * P_[..., 0:1] * .028 * rk[..., None] + A3(0, 1, 0) * P_[..., 1:2] * .021 * rk[..., None]; i = np.arange(24)[:, None] * 49; j = np.arange(48)[None]; q = np.stack([i + j, i + j + 1, i + j + 50, i + j + 49], -1).reshape(-1, 4); p = pk.reshape(-1, 3); NN = vn(p, q); sg = np.sign((NN * (p - K0 - d0 * .026)).sum(1).mean()); add('sashH', p, NN * sg, tris(q) if sg > 0 else tris(q)[:, ::-1], np.stack([u_.ravel() * .03, .12 + .03 * v_.ravel()], 1), hipW(p), np.repeat((.50 + .55 * ss(-.9, .5, gv) * np.where(rk < .86, .7, 1)).reshape(-1, 1), 3, 1))
    # ---- arms and ankles
    for s, x in (('L', 1), ('R', -1)):
        c, ax, X, N = limb_ring('arm' + s, 'fore' + s, .47, .021, .006, 7, 5, 'goldBand', [0, .003, .002, .002, .002, .003, 0]); o = nrm(A3(x * .8, .35, .60)); o = nrm(o - ax * (o @ ax)); P = cast(c, o, .15)[0]; W = bw(P[None], 30)[0]; leaf('goldLeaf', P + o * .008 - ax * -.030, o, -ax, .050, .078, .010, W); gem(P + o * .0195 - ax * .004, o, .0085, 'R', W, 1.35, up=-ax)
        for k in (-1, 1): leaf('goldLeaf', P + o * .005 + ax * .020 + np.cross(ax, o) * k * .012, nrm(o + np.cross(ax, o) * k * .5), nrm(-ax + np.cross(ax, o) * k * .8), .030, .046, .006, W)
        for e in (0, -1): ball('pearl', resample(np.r_[X[e], X[e][:1]] + 0 * X[e][:1], .0078), .0035)
        limb_ring('foreT' + s, 'hand' + s, .60, .026, .005, 9, 4, 'goldBand', [0, .004, .002, .001, .001, .001, .002, .004, 0]); limb_ring('foreT' + s, 'hand' + s, .28, .0045, .0055, 5, 20, 'goldPlain', [0, .003, .004, .003, 0]); limb_ring('foreT' + s, 'hand' + s, .18, .0045, .0055, 5, 20, 'goldPlain', [0, .003, .004, .003, 0])
        c, ax, X, N = limb_ring('shin' + s, 'foot' + s, .90, .017, .008, 7, 4, 'goldBand', [0, .004, .003, .003, .003, .004, 0]); W = np.zeros(len(names)); W[bi['shin' + s]] = 1; Q_ = resample(np.r_[X[-1], X[-1][:1]], .0150); ball('goldPlain', Q_ + A3(0, -.006, 0) + nrm(Q_ - c) * .003, .0068)
else:
    def mala(x0, yt, yb, r, off, back=True, p=1.0):
        t = np.linspace(-1, 1, 80); P = smooth(np.array([Ff(x0 * np.sin(k * np.pi / 2), yt - (yt - yb) * np.cos(k * np.pi / 2) ** p, off) for k in t])[None], 5, False)[0]; B_ = np.array([cast(A3(0, yt - .06, J('neck')[2]), A3(np.sin(a), 1.0 + .25 * np.cos(a), np.cos(a) * 1.0), .4)[0] + A3(0, off, 0) for a in np.linspace(np.pi / 2 - .3, 3 * np.pi / 2 + .3, 24)]); P = np.r_[P, smooth(B_[None], 5, False)[0]] if back else P; Q_ = resample(np.r_[P, P[:1]], r * 2.08); ball('bead', Q_, r * (1 + .08 * np.sin(np.arange(len(Q_)) * 2.3)))
    yt = J('neck')[1] - .055; mala(.098, yt, yt - .33, .0098, .020); mala(.088, yt, yt - .215, .0078, .012)
    for s in 'LR': c, ax, X, N = limb_ring('arm' + s, 'fore' + s, .45, .004, .004, 3, 1, 'thread'); G['thread'].pop(); ball('bead', resample(np.r_[X[1], X[1][:1]], .0150), .0074); c, ax, X, N = limb_ring('foreT' + s, 'hand' + s, .62, .004, .004, 3, 1, 'thread'); G['thread'].pop(); ball('bead', resample(np.r_[X[1], X[1][:1]], .0132), .0065)
    if not G.get('thread'): G.pop('thread', None)
    # waist cloth roll
    WH = np.zeros(len(names)); WH[bi['hips']] = 1; cz = J('hips')[2] + .02; th = np.arange(120) / 120 * 2 * np.pi; yB = 1.012; rad = np.array([np.linalg.norm((cast(A3(0, yB, cz), A3(np.sin(k), 0, np.cos(k)), .4, CLOTH)[0] - A3(0, yB, cz))[[0, 2]]) for k in th])
    for _ in range(20): rad = .5 * rad + .25 * (np.roll(rad, 1) + np.roll(rad, -1))
    for dy, o, r in ((.012, .004, .0125), (-.008, .006, .0135), (.030, .000, .0095)): a = th; P = np.stack([np.sin(a) * (rad + o), yB + dy + .004 * np.sin(a * 2 + dy * 90), cz + np.cos(a) * (rad + o)], 1); tube('sash', P, r, WH, True, 10)
# ---------------------------------------------------------------- finger nails: domed plates that follow the finger
TIPS = {k: np.array(p) for k, p in json.load(open(f'{OUT}/{WHO}.json'))['tips'].items()}; HJ = json.load(open(f'{OUT}/{WHO}.json'))['hand']; VN = vn(v, f); sz = LM['iod'] / .064
for s in 'LR':
    pn = np.array(HJ[s]['n'])
    for k in range(1, 6):
        b, tp = J(f'f{k}3{s}'), TIPS[f'{k}{s}']; d = nrm(tp - b); dz = nrm(-pn + d * (pn @ d)); wi, ln = {1: (.0158, .0165), 2: (.0118, .0138), 3: (.0122, .0142), 4: (.0116, .0136), 5: (.0094, .0112)}[k]; wi, ln = wi * sz * .98, ln * sz
        if k == 1: y0 = np.cross(d, dz) * (1 if s == 'L' else -1); dz = nrm(dz * np.cos(1.17) + y0 * np.sin(1.17))          # the thumb is turned by 67 degrees
        lat = np.cross(d, dz); ext = (.0014 if HAN else .0004) * sz; U, Tt = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(0, 1, 14)); L0 = (tp - b) @ d; X = np.zeros(U.shape + (3,)); wd = wi * .5 * np.where(Tt < .25, np.sqrt(np.clip(1 - ((.25 - Tt) / .25) ** 2 * .62, 0, 1)), 1) * (1 - (.42 if HAN else .22) * ss(.72, 1, Tt) ** 1.5); lim = L0 - .0026 * sz
        for i in range(14):
            for j in range(11):
                a = L0 - ln + (ln + ext) * Tt[i, j]; a2 = min(a, lim); q = b + d * a2 + lat * U[i, j] * wd[i, j]; u_ = 1.0
                while u_ > .3 and BODY.ray_cast(Vector(q + lat * U[i, j] * wd[i, j] * (u_ - 1) + dz * .016), Vector(-dz), .016)[0] is None: u_ -= .1
                q = q + lat * U[i, j] * wd[i, j] * (u_ - 1); h_ = BODY.ray_cast(Vector(q + dz * .016), Vector(-dz), .016)[0]; h = np.array(h_) if h_ else q + dz * .005 * sz; X[i, j] = h + d * (a - a2) + dz * (.0007 + .0005 * (1 - U[i, j] ** 2) - 14 * max(a - a2, 0) ** 2)
        for _ in range(2): X[1:-1] = .5 * X[1:-1] + .25 * (X[2:] + X[:-2])
        p = X.reshape(-1, 3); i = np.arange(13)[:, None] * 11; j = np.arange(10)[None]; q = np.stack([i + j, i + j + 1, i + j + 12, i + j + 11], -1).reshape(-1, 4); N = vn(p, q); g = np.sign((N @ dz).mean()); N *= g; lin = lambda c: np.array([(int(c[z:z + 2], 16) / 255) ** 2.2 for z in (1, 3, 5)]); base_, tipc, rim = (lin('#a9795f'), lin('#c4a07c'), lin('#5a3526')) if HAN else (lin('#c0907a'), lin('#d3b298'), lin('#7a4a38')); tt = Tt.ravel(); uu = np.abs(U.ravel()); c_ = base_ + (lin('#d0a68e') - base_) * ss(.24, .14, tt)[:, None] * .7; c_ = c_ + (tipc - c_) * ss(.74, .84, tt)[:, None]; c_ = c_ + (rim - c_) * np.maximum(ss(.84, 1, uu) * ss(1, .8, tt), ss(.07, .0, tt))[:, None] * .85; W = np.zeros((len(p), len(names))); W[:, bi[f'f{k}3{s}']] = 1; add('nail', p, N, tris(q) if g > 0 else tris(q)[:, ::-1], None, W, c_)
# ---------------------------------------------------------------- where the crown sits
hv = v[(w[:, bi['head']] > .2)]; y0 = LM['eye'][1] + .052 * LM['iod'] / .064; q = hv[np.abs(hv[:, 1] - y0) < .010]; crown = dict(y=float(y0), z=float((q[:, 2].max() + q[:, 2].min()) / 2), rx=float(np.abs(q[:, 0]).max()), rz=float((q[:, 2].max() - q[:, 2].min()) / 2)); ear = hv[np.abs(hv[:, 0]) > np.abs(hv[:, 0]).max() * .80]; lo = ear[ear[:, 1] < ear[:, 1].min() + .012]; crown['ear'] = [float(np.abs(lo[:, 0]).mean()), float(ear[:, 1].min()) + .003, float(lo[:, 2].mean())]
parts = {}
for m, L in G.items():
    off = np.cumsum([0] + [len(a[0]) for a in L[:-1]]); W = np.concatenate([a[4] for a in L]); ix = np.argsort(-W, 1)[:, :4]; sw = np.take_along_axis(W, ix, 1); parts[m] = dict(v=np.concatenate([a[0] for a in L]).astype(F), n=np.concatenate([a[1] for a in L]).astype(F), t=np.concatenate([a[2] + o for a, o in zip(L, off)]).astype(np.uint32), uv=np.concatenate([a[3] for a in L]).astype(F), c=np.concatenate([a[5] for a in L]).astype(F), si=ix.astype(np.uint8), sw=(sw / np.maximum(sw.sum(1, keepdims=True), 1e-9)).astype(F))
save(OUT, WHO + '_c', parts, {'crown': crown}); print(f'[{WHO} costume {time.time() - T0:.1f}s] done', crown)
