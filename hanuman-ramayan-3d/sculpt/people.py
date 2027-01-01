"""The two people of the film, shaped on the CC0 MakeHuman mesh: Hanuman ji (vanar) and Maharishi Valmiki."""
import numpy as np, mh
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def both(h, d, n, w):
    for s in 'lr': h.t(f'{d}/{s}-{n}', w)
def marks(h):
    """face landmarks in metres"""
    B, _ = mh.rig(h); b = np.unique(h.f[h.g == 'body']); v = h.v[b]; e = h.joint('joint-l-eye'); m = .5 * (B['oris05'][1] + B['oris01'][1]); q = v[(abs(v[:, 0]) < .004) & (v[:, 1] > m[1] + .30 * (e[1] - m[1])) & (v[:, 1] < e[1])]
    return dict(eye=e, mouth=m, nose=q[q[:, 2].argmax()], head=h.joint('joint-head'), iod=2 * e[0])
def scale_to(h, H):
    b = np.unique(h.f[h.g == 'body']); q = H / h.v[b, 1].max(); h.v *= q; h.k *= q; return h
EXPR = {'smile': {'mouth-corner-puller': .85, 'eye-left-slit': .30, 'eye-right-slit': .30}, 'grief': {'eyebrows-left-inner-up': .9, 'eyebrows-right-inner-up': .9, 'mouth-depression': .45}}
def mirror(h):
    """make left and right exactly equal: every vertex is averaged with its mirror partner"""
    from scipy.spatial import cKDTree
    d, p = cKDTree(h.v0).query(h.v0 * [-1, 1, 1]); ok = (d < 2e-3) & (p[p] == np.arange(len(p))); h.v = np.where(ok[:, None], .5 * (h.v + h.v[p] * [-1, 1, 1]), h.v); print('mirror: paired', ok.sum(), 'of', len(ok)); return h
def wrists(h, K=1.0):
    """the forearm runs into the hand without a thin neck"""
    B, MW = mh.rig(h); n_ = lambda a: a / np.linalg.norm(a)
    for s in 'LR':
        w = np.zeros(len(h.v))
        for b, (i, a) in MW.items():
            if b.endswith('.' + s) and b.split('.')[0].rstrip('0123456789-') in ('lowerarm', 'wrist', 'metacarpal', 'finger'): w[i] += a
        E, H, M = B['lowerarm01.' + s][0], B['wrist.' + s][0], B['finger3-1.' + s][0]; ax = n_(H - E); nn = np.cross(n_(M - H), B['finger2-1.' + s][0] - B['finger5-1.' + s][0]); nn = n_(nn - ax * (nn @ ax)); sd = np.cross(ax, nn); r = h.v - E; t = r @ ax / np.linalg.norm(H - E); T = [.0, .10, .25, .40, .55, .70, .80, .90, 1.0, 1.08, 1.2]; full = K >= 1
        a, b = r @ nn, r @ sd; k = np.clip(w, 0, 1); h.v += k[:, None] * ((a * (np.interp(t, T, [1.02, 1.03, 1.04, 1.12, 1.42, 1.66, 1.68, 1.60, 1.46, 1.20, 1.05] if full else [1, .97, .95, .98, 1.11, 1.26, 1.32, 1.36, 1.34, 1.16, 1.06]) - 1) * K)[:, None] * nn + (b * (np.interp(t, T, [1.03, 1.10, 1.21, 1.27, 1.38, 1.42, 1.41, 1.37, 1.27, 1.08, 1.02] if full else [1, .98, .97, 1.0, 1.07, 1.15, 1.19, 1.22, 1.18, 1.06, 1.02]) - 1) * K)[:, None] * sd)
def orbit(h):
    """melts the bag and the hard groove around the eye, the lid margin itself is not touched"""
    import scipy.sparse as sp
    b = h.f[h.g == 'body']; n = len(h.v); i = np.concatenate([b[:, 0], b[:, 1], b[:, 2], b[:, 3]]); j = np.concatenate([b[:, 1], b[:, 2], b[:, 3], b[:, 0]]); A = sp.coo_matrix((np.ones(2 * len(i)), (np.r_[i, j], np.r_[j, i])), (n, n)).tocsr(); A.data[:] = 1; d = np.maximum(np.asarray(A.sum(1)).ravel(), 1)[:, None]
    M = np.zeros(n)
    for q in 'lr':
        e = h.part(f'helper-{q}-eye')[0]; R = np.ptp(e[:, 1]) / 2; c = (e.max(0) + e.min(0)) / 2; c[2] = e[:, 2].max() - R; o = h.v - c; r = np.linalg.norm(o, axis=1) / R; M = np.maximum(M, ss(1.10, 1.32, r) * ss(2.7, 1.8, r) * ss(-.3, .2, o[:, 2] / R) * np.where(o[:, 1] < 0, 1, .55) * (np.asarray(A.sum(1)).ravel() > 0))
    for _ in range(30): h.v += .5 * M[:, None] * (A @ h.v / d - h.v)
def ears():
    """vertices that belong to the two ears"""
    o = []
    for q in 'lr':
        r = [l.split() for l in open(f'{mh.D}/targets/ears/{q}-ear-wing-incr.target') if l[0] != '#' and l.strip()]; d = np.array([[float(k) for k in l[1:4]] for l in r]); d = np.linalg.norm(d, axis=1); o += [int(l[0]) for l, e in zip(r, d) if e > .10 * d.max()]
    return np.array(sorted(o))
def reface(h, k):
    """the approved face of Hanuman ji: large round eyes, big round ears, a calm muzzle without creases"""
    import scipy.sparse as sp
    I = k['iod'] / .064; D_ = k['iod']; f = (k['eye'][1] - h.v[:, 1]) / D_; h.v[:, 1] += D_ * np.interp(f, [.10, .40, .72, 1.10, 1.45, 2.0, 2.6], [0, .12, .135, .19, .17, .12, 0]) * ss(k['eye'][2] - .125 * I, k['eye'][2] - .055 * I, h.v[:, 2]) * (abs(h.v[:, 0]) < .30); k = marks(h)
    b = h.f[h.g == 'body']; n = len(h.v); i = b[:, [0, 1, 2, 3]].ravel('F'); j = b[:, [1, 2, 3, 0]].ravel('F'); A = sp.coo_matrix((np.ones(2 * len(i)), (np.r_[i, j], np.r_[j, i])), (n, n)).tocsr(); A.data[:] = 1; d = np.maximum(np.asarray(A.sum(1)).ravel(), 1)[:, None]; on = np.asarray(A.sum(1)).ravel() > 0
    x, y, z = h.v.T; e, m = k['eye'], k['mouth']; ax = abs(x); el = lambda cx, cy, rx, ry: np.sqrt(((ax - cx * I) / (rx * I)) ** 2 + ((y - cy) / (ry * I)) ** 2); M = ss(1.15, .7, el(0, m[1] + .004 * I, .058, .046)) * ss(.9, 1.25, el(0, m[1], .037, .0085)) * ss(.95, 1.35, el(0, k['nose'][1] - .003 * I, .024, .018)) * ss(e[2] - .05 * I, e[2] - .02 * I, z) * on
    for _ in range(40): h.v += .5 * M[:, None] * (A @ h.v / d - h.v)
    for q in 'lr':
        u = h.part(f'helper-{q}-eye')[4]; E = h.v[u]; R = np.ptp(E[:, 1]) / 2; c = (E.max(0) + E.min(0)) / 2; c[2] = E[:, 2].max() - R; o = h.v - c; g = ss(2.5, 1.25, np.linalg.norm(o, axis=1) / R)[:, None]; g[u] = 1; h.v += o * g * np.array([.17, .24, .17]) * 1.0 - np.array([0, 0, .17 * R * .75]) * g
    k = marks(h); x, y, z = h.v.T; ax = abs(x); f = ss(e[2] - .03 * I, e[2], z); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx * I) / (rx * I)) ** 2 - ((y - cy) / (ry * I)) ** 2) * f; n = k['nose']
    h.v[:, 2] += I * (.0050 * g(0, n[1] - .001 * I, .010, .008) + .0028 * g(.0135, n[1] - .004 * I, .0055, .0055) - .0022 * g(.0085, n[1] - .002 * I, .0030, .006)); h.v[:, 1] -= I * .0032 * g(0, n[1] - .005 * I, .007, .006)      # a small round tip between two soft wings
    u = ears()
    for s in (1, -1):
        w = u[(h.v[u, 0] * s > 0)]; E = h.v[w]; r = np.array([E[:, 0][np.argsort(E[:, 0] * s)[:12]].mean(), .5 * (E[:, 1].max() + E[:, 1].min()), E[:, 2].max()]); t = ss(0, .012 * I, (E[:, 0] - r[0]) * s)[:, None]; h.v[w] = E + (E - r) * np.array([.16, -.10, -.04]) * t + np.array([s * .001, -.014, .006]) * I * t
def hanuman():
    h = mh.Human(); h.macro({'caucasian': .60, 'african': .15, 'asian': .25}, {'young': 1}, 1, .10, .3, 1)
    for m, w in (('maxmuscle', .45), ('averagemuscle', -.45)): h.t(f'macrodetails/universal-male-young-{m}-averageweight', w)        # past the normal maximum: a hero's build
    for n, w in {'torso/torso-vshape-incr': .12, 'torso/torso-scale-horiz-incr': .12, 'torso/torso-muscle-pectoral-incr': 1.1, 'torso/torso-muscle-dorsi-incr': .25, 'stomach/stomach-tone-incr': 1.2, 'neck/neck-scale-vert-decr': .25, 'neck/neck-scale-horiz-incr': .45, 'neck/neck-back-scale-depth-incr': .5,
                 'nose/nose-scale-depth-decr': .25, 'nose/nose-scale-horiz-incr': .16, 'nose/nose-flaring-incr': .35, 'nose/nose-point-up': .15, 'nose/nose-scale-vert-decr': .55, 'nose/nose-width2-incr': .10, 'nose/nose-width3-incr': .20, 'nose/nose-trans-up': .70,
                 'mouth/mouth-scale-horiz-incr': .75, 'mouth/mouth-upperlip-height-decr': .45, 'mouth/mouth-upperlip-volume-decr': .3, 'mouth/mouth-lowerlip-volume-decr': .45, 'mouth/mouth-lowerlip-height-decr': .1, 'mouth/mouth-trans-down': .12, 'mouth/mouth-angles-up': 1.0, 'mouth/mouth-cupidsbow-decr': .4,
                 'forehead/forehead-scale-vert-decr': .2, 'chin/chin-width-incr': .8, 'chin/chin-prominent-incr': .45, 'chin/chin-bones-incr': 1.0, 'chin/chin-jaw-drop-incr': .45, 'head/head-square': .25, 'head/head-scale-vert-decr': .25, 'eyebrows/eyebrows-trans-forward': .12, 'eyebrows/eyebrows-angle-up': .60, 'eyebrows/eyebrows-trans-up': .45}.items(): h.t(n, w)
    for d, n, w in (('armslegs', 'upperarm-muscle-incr', .7), ('armslegs', 'upperarm-shoulder-muscle-incr', .5), ('armslegs', 'lowerarm-muscle-incr', .7), ('armslegs', 'lowerleg-muscle-incr', .5), ('cheek', 'cheek-bones-incr', 1.0), ('cheek', 'cheek-volume-incr', -.0), ('cheek', 'cheek-inner-decr', .0), ('ears', 'ear-scale-incr', 1.0), ('ears', 'ear-wing-incr', 1.0), ('ears', 'ear-shape-round', 1.0), ('ears', 'ear-lobe-decr', .4), ('eyes', 'eye-scale-incr', 1.45), ('eyes', 'eye-height2-incr', .95), ('eyes', 'eye-height1-incr', .6), ('eyes', 'eye-height3-incr', .55), ('eyes', 'eye-corner2-up', .75), ('eyes', 'eye-bag-decr', 1.0), ('eyes', 'eye-bag-in', .5)): both(h, d, n, w)
    h.finish(); scale_to(h, 1.98); k = marks(h); vanar(h, k); orbit(h); reface(h, k); wrists(h); return mirror(h)
def vanar(h, k):
    """a soft muzzle and cheek planes of a noble vanar, over a human skull"""
    v = h.v; I = k['iod'] / .064; x, y, z = v.T; ax = abs(x); m, e = k['mouth'] + np.array([0, .0105 * I, 0]), k['eye']; near = (y > m[1] - .09 * I) & (y < e[1] + .12 * I) & (z > e[2] - .10 * I)
    g = lambda cx, cy, rx, ry, p=2.0: np.exp(-((np.abs(ax - cx) / (rx * I)) ** p + (np.abs(y - cy) / (ry * I)) ** p)) * near; front = ss(e[2] - .060 * I, e[2] + .010 * I, z)
    muz = g(0, m[1] + .004 * I, .040, .036, 2.4) * front; dz = np.zeros(len(v)); dx = np.zeros(len(v))
    dz += .0200 * I * muz; dx += np.sign(x) * .0045 * I * muz * ss(.006, .035, ax); dz += .0052 * I * g(.0165, m[1] + .0125 * I, .0140, .011) * front       # rounded pads of the upper lip
    dz -= .0032 * I * g(.0480, m[1] + .008 * I, .0160, .030) * front; dz += .0036 * I * g(.053, e[1] - .027 * I, .020, .012) * front                        # crease around the muzzle, cheek bone
    dz += .0026 * I * g(.032, e[1] + .0270 * I, .024, .0085) * front; dz -= .0016 * I * g(0, e[1] + .004 * I, .012, .010) * front; dz += .0105 * I * g(0, m[1] - .034 * I, .026, .016) * front   # brow, root of the nose, firm chin
    h.v = v + np.stack([dx, 0 * dx, dz], 1)
def valmiki():
    h = mh.Human(); h.macro({'caucasian': .75, 'african': .10, 'asian': .15}, {'old': .78, 'young': .22}, .0, -.45, .1, .6)
    for n, w in {'torso/torso-vshape-incr': .25, 'nose/nose-hump-incr': .25, 'nose/nose-point-down': .2, 'mouth/mouth-angles-up': .25, 'forehead/forehead-scale-vert-incr': .35, 'head/head-oval': .4, 'neck/neck-scale-horiz-incr': .2, 'eyebrows/eyebrows-trans-forward': .3, 'eyebrows/eyebrows-angle-down': .25, 'nose/nose-scale-horiz-incr': .2, 'neck/neck-double-decr': .5}.items(): h.t(n, w)
    for d, n, w in (('cheek', 'cheek-bones-incr', .5), ('ears', 'ear-lobe-incr', .8), ('ears', 'ear-scale-incr', .25), ('eyes', 'eye-scale-incr', .30), ('eyes', 'eye-height2-incr', .25), ('eyes', 'eye-corner2-down', .15)): both(h, d, n, w)
    h.finish(); scale_to(h, 1.74); wrists(h, .65); return mirror(h)
