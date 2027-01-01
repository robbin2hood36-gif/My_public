"""Small SDF sculpting kit: smooth primitives -> smooth mesh with normals, colours, skin weights and fur."""
import numpy as np, json, os
from scipy.ndimage import zoom
from skimage.measure import marching_cubes
F = np.float32

def V(*a): return np.array(a, F)
def length(p): return np.sqrt(np.einsum('ij,ij->i', p, p))
def rot(ax, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a)
    return {'x': np.array([[1,0,0],[0,c,-s],[0,s,c]],F), 'y': np.array([[c,0,s],[0,1,0],[-s,0,c]],F), 'z': np.array([[c,-s,0],[s,c,0],[0,0,1]],F)}[ax]
def ell(P, c, r, R=None):
    p = P - V(*c)
    if R is not None: p = p @ R
    r = V(*r); k0 = length(p / r); k1 = length(p / (r * r))
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def sph(P, c, r): return length(P - V(*c)) - r
def cap(P, a, b, r1, r2=None):
    a, b = V(*a), V(*b); r2 = r1 if r2 is None else r2
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
    return length(P - a - t[:, None] * ab) - (r1 + (r2 - r1) * t)
def poly(P, pts, rs):
    d = None
    for i in range(len(pts) - 1):
        e = cap(P, pts[i], pts[i+1], rs[i], rs[i+1]); d = e if d is None else np.minimum(d, e)
    return d
def rbox(P, c, h, r, R=None):
    p = P - V(*c)
    if R is not None: p = p @ R
    q = np.abs(p) - (V(*h) - r)
    return length(np.maximum(q, 0)) + np.minimum(q.max(1), 0) - r
def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a * (1 - t[:, None]) + b * t[:, None]
def hexc(h):
    c = np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], F) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F)   # linear
def vnoise(P, f, seed=0):
    """cheap smooth value noise"""
    p = P * f + seed * 17.3; i = np.floor(p).astype(np.int64); u = (p - i).astype(F); u = u * u * (3 - 2 * u)
    def h(d):
        q = i + np.array(d); n = (q[:, 0] * 374761393 + q[:, 1] * 668265263 + q[:, 2] * 2147483647 + seed * 144665) & 0xffffffff
        n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff).astype(F) / 65535
    x0 = h((0,0,0)) * (1-u[:,0]) + h((1,0,0)) * u[:,0]; x1 = h((0,1,0)) * (1-u[:,0]) + h((1,1,0)) * u[:,0]
    x2 = h((0,0,1)) * (1-u[:,0]) + h((1,0,1)) * u[:,0]; x3 = h((0,1,1)) * (1-u[:,0]) + h((1,1,1)) * u[:,0]
    y0 = x0 * (1-u[:,1]) + x1 * u[:,1]; y1 = x2 * (1-u[:,1]) + x3 * u[:,1]
    return y0 * (1-u[:,2]) + y1 * u[:,2]

def mesh(fn, lo, hi, h, chunk=400000):
    """narrow-band marching cubes"""
    lo, hi = np.array(lo, F), np.array(hi, F); m = 4
    nc = np.ceil((hi - lo) / (h * m)).astype(int) + 1
    def grid(n, st):
        ax = [lo[k] + np.arange(n[k], dtype=F) * st for k in range(3)]
        return np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    def ev(P): return np.concatenate([fn(P[i:i+chunk]) for i in range(0, len(P), chunk)]).astype(F)
    c = ev(grid(nc, h * m)).reshape(nc); n = (nc - 1) * m + 1
    f = zoom(c, [n[k] / nc[k] for k in range(3)], order=1, grid_mode=False, mode='nearest').astype(F)
    mask = np.abs(f) < h * m * 1.9
    idx = np.argwhere(mask).astype(F); f[mask] = ev(lo + idx * h)
    v, t, _, _ = marching_cubes(f, 0.0); v = (lo + v * h).astype(F)
    e = h * .6; N = np.stack([ev(v + V(*(e * np.eye(3)[k]))) - ev(v - V(*(e * np.eye(3)[k]))) for k in range(3)], 1)
    N /= np.maximum(length(N)[:, None], 1e-9)
    # orient triangles outwards
    a, b, c_ = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    if np.einsum('ij,ij->i', np.cross(b - a, c_ - a), N[t[:, 0]]).mean() < 0: t = t[:, ::-1]
    return v, N.astype(F), t.astype(np.uint32)

def seg_dist(P, a, b):
    a, b = V(*a), V(*b); ab = b - a; L = ab @ ab
    t = np.clip(((P - a) @ ab) / L, 0, 1) if L > 1e-9 else np.zeros(len(P), F)
    return length(P - a - t[:, None] * ab)
def weights(P, segs, p=5):
    """segs: list of (bone index, a, b, radius, mask fn or None) -> 4 best bones"""
    nb = max(s[0] for s in segs) + 1; W = np.zeros((len(P), nb), F)
    for bi, a, b, r, mk in segs:
        w = 1 / np.maximum(seg_dist(P, a, b) / r, .08) ** p
        if mk is not None: w = w * mk(P)
        W[:, bi] = np.maximum(W[:, bi], w)
    ix = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, ix, 1); w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    return ix.astype(np.uint8), w.astype(F)

def fur(v, N, t, col, n, density, flow, leng, width, seed=1, lift=.35, tip=1.25, curl=.0):
    """blades lying on the surface; normals follow the surface so the coat shades softly"""
    rng = np.random.default_rng(seed); a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    cen = (a + b + c) / 3; ar = length(np.cross(b - a, c - a)) * np.maximum(density(cen), 0)
    f = rng.choice(len(t), n, p=ar / ar.sum()); u = rng.random((n, 2), dtype=F); s = u.sum(1) > 1; u[s] = 1 - u[s]
    w = np.stack([1 - u.sum(1), u[:, 0], u[:, 1]], 1)
    tri = t[f]; P = sum(v[tri[:, k]] * w[:, k:k+1] for k in range(3)); Nn = sum(N[tri[:, k]] * w[:, k:k+1] for k in range(3)); Nn /= length(Nn)[:, None]
    C = sum(col[tri[:, k]] * w[:, k:k+1] for k in range(3))
    d = flow(P, Nn) + rng.normal(0, .16, (n, 3)).astype(F); d -= Nn * np.einsum('ij,ij->i', d, Nn)[:, None]; d /= np.maximum(length(d)[:, None], 1e-6)
    L = leng(P) * rng.uniform(.65, 1.25, n).astype(F); wd = width * rng.uniform(.7, 1.3, n).astype(F)
    side = np.cross(Nn, d); q = (Nn * lift + d); q /= length(q)[:, None]; q2 = Nn * lift * .15 + d; q2 /= length(q2)[:, None]
    p0 = P - Nn * .15 * wd[:, None]; p1 = p0 + q * (L * .5)[:, None]; p2 = p1 + q2 * (L * .5)[:, None] + side * (rng.normal(0, 1, n) * curl * L)[:, None].astype(F)
    sw = side * (wd * .5)[:, None]
    pos = np.stack([p0 - sw, p0 + sw, p1 - sw * .8, p1 + sw * .8, p2], 1).reshape(-1, 3).astype(F)
    nn = Nn[:, None] * np.ones((1, 5, 1), F) + d[:, None] * np.array([0, 0, .15, .15, .35], F)[None, :, None]; nn = nn.reshape(-1, 3); nn /= length(nn)[:, None]
    k = rng.uniform(.82, 1.14, (n, 1)).astype(F); g = np.array([.72, .72, .98, .98, tip], F)
    cc = (C[:, None] * k[:, None] * g[None, :, None]).reshape(-1, 3)
    i = np.arange(n, dtype=np.uint32)[:, None] * 5
    idx = (i + np.array([[0, 1, 2, 2, 1, 3, 2, 3, 4]], np.uint32)).reshape(-1, 3)
    return pos, nn.astype(F), idx, np.clip(cc, 0, 1).astype(F), P.repeat(5, 0)

def save(out, name, parts, extra=None):
    """parts: {meshname: dict(v,n,t,c,si,sw)}"""
    os.makedirs(out, exist_ok=True); head = {'meshes': {}, **(extra or {})}; buf = b''
    for k, m in parts.items():
        e = {}
        for key, arr in m.items():
            if arr is None: continue
            if key == 'uv': arr = np.asarray(arr, np.float32)
            if key == 'n': arr = np.clip(np.round(arr * 32767), -32767, 32767).astype(np.int16); arr = np.concatenate([arr, np.zeros((len(arr), 1), np.int16)], 1)
            if key == 'c': arr = np.round(np.sqrt(np.clip(arr, 0, 1)) * 65535).astype(np.uint16); arr = np.concatenate([arr, np.zeros((len(arr), 1), np.uint16)], 1)
            if key in ('m', 'mn'): arr = np.clip(np.round(arr * (32767 / (.05 if key == 'm' else 2))), -32767, 32767).astype(np.int16)
            if key == 'sw': arr = np.round(arr * 65535).astype(np.uint16)
            b = np.ascontiguousarray(arr).tobytes(); b += b'\0' * (-len(b) % 4)
            e[key] = [len(buf), int(arr.size), str(arr.dtype), int(arr.shape[1])]; buf += b
        head['meshes'][k] = e; print(f'  {name}.{k}: {len(m["v"])} verts, {len(m["t"])} tris')
    open(f'{out}/{name}.bin', 'wb').write(buf); json.dump(head, open(f'{out}/{name}.json', 'w'))
