"""Maharishi Valmiki: original 3D design. Same skeleton layout as hanuman.py, slimmer build."""
import sys, time; from sdf import *; import hanuman as hn
OUT = sys.argv[1]; Q = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
SKIN, SKIND, HAIR, HAIRD, ROBE, ROBED, EDGE, LIP = map(hexc, ['#b57a4a', '#7c4a28', '#f3ede2', '#b9aea0', '#d9781f', '#8a3c12', '#a83a18', '#8c4a38'])
ab = np.abs; ARM = hn.ARM; A = np.array([.215, 1.455, 0]); L1, L2 = .275, .255
B = [('hips', None, (0, .97, 0)), ('spine', 'hips', (0, 1.1, 0)), ('chest', 'spine', (0, 1.27, 0)), ('neck', 'chest', (0, 1.51, -.01)), ('head', 'neck', (0, 1.63, 0))]
for s, x in (('L', 1), ('R', -1)):
    E_ = A + ARM * L1; W = E_ + ARM * L2
    B += [(f'clav{s}', 'chest', (x * .04, 1.46, 0)), (f'arm{s}', f'clav{s}', (x * A[0], A[1], 0)), (f'fore{s}', f'arm{s}', (x * E_[0], E_[1], 0)), (f'hand{s}', f'fore{s}', (x * W[0], W[1], 0))]
for s, x in (('L', 1), ('R', -1)): B += [(f'leg{s}', 'hips', (x * .095, .92, 0)), (f'shin{s}', f'leg{s}', (x * .1, .50, .015)), (f'foot{s}', f'shin{s}', (x * .1, .085, -.02))]
names = [b[0] for b in B]; pos = {b[0]: np.array(b[2], float) for b in B}; I = names.index
def torso(p):
    d = ell(p, (0, 1.33, -.01), (.178, .22, .125)); d = smin(d, ell(p, (0, 1.12, .012), (.15, .18, .115)), .1); d = smin(d, ell(p, (0, .96, 0), (.16, .12, .125)), .08)
    d = smin(d, cap(p, (.02, 1.53, -.03), (.19, 1.47, -.015), .046, .045), .06); d = smin(d, cap(p, (0, 1.45, -.02), (0, 1.66, 0), .068, .062), .05)
    d = smin(d, ell(p, (.08, 1.385, .07), (.085, .06, .05)), .05); return smin(d, ell(p, (.212, 1.455, 0), (.068, .075, .07)), .04)
def body(P):
    p = P.copy(); p[:, 0] = ab(p[:, 0]); d = torso(p); S, E_, W = A, A + ARM * L1, A + ARM * (L1 + L2)
    d = smin(d, cap(p, S, E_, .050, .038), .03); d = smin(d, cap(p, E_, W, .038, .026), .02); d = smin(d, ell(p, E_ + ARM * .07, (.041, .085, .043), rot('z', 39.8)), .03)
    e = cap(p, (.1, .5, .015), (.1, .1, -.02), .055, .036); e = smin(e, cap(p, (.1, .05, -.05), (.112, .035, .09), .042, .037), .03)
    for k in range(5): e = smin(e, cap(p, (.076 + k * .019, .027, .1), (.072 + k * .023, .018, .158 - abs(k - 1) * .008 - (k > 2) * .012), .018 if k else .022, .014), .012)
    return smin(d, smax(e, -p[:, 1], .01), .03)
def body_col(P, N):
    n = vnoise(P, 11, 1); c = mix(np.tile(SKIN, (len(P), 1)), np.tile(SKIND, (len(P), 1)), np.clip(.35 * ss(.02, -.1, P[:, 2]) + .3 * (n - .4), 0, 1)); return c
def robe(P):
    d = None; y = P[:, 1]
    for x in (1, -1):
        ang = np.arctan2(P[:, 0] - x * .1, P[:, 2]); pl = (.008 * np.sin(ang * 12 + y * 4 + 1.5 * np.sin(y * 8)) + .004 * np.sin(ang * 27 + y * 7)) * ss(.95, .7, y)
        e = cap(P, (x * .09, .92, 0), (x * .10, .5, .01), .118, .118); e = smin(e, cap(P, (x * .10, .5, .01), (x * .105, .17, -.005), .118, .125), .06) - pl; d = e if d is None else smin(d, e, .11)
    d = smin(d, ell(P, (0, .97, 0), (.172, .14, .14)) - .004 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 22 + y * 26), .05); d = smax(d, y - 1.045, .015); return smax(d, .115 + .012 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 7) - y, .012)
def shawl(P):
    p = P.copy(); p[:, 0] = ab(p[:, 0]); x, y, z = P.T; a = np.array([.165, 1.56]); b = np.array([-.17, 1.03]); u = (b - a) / np.hypot(*(b - a)); n = np.array([-u[1], u[0]]); q = (x - a[0]) * n[0] + (y - a[1]) * n[1]; l = (x - a[0]) * u[0] + (y - a[1]) * u[1]
    f = .0055 * np.sin(q * 110 + 1.6 * np.sin(l * 9) + z * 6) + .003 * np.sin(q * 210 + l * 12)
    d = smax(torso(p) - .016 - f, -(torso(p) - .002), .004); d = smax(d, ab(q) - (.078 + .02 * l), .014); return smax(d, 1.0 - y, .01)
def cloth_col(edge):
    def f(P, N):
        y = P[:, 1]; c = mix(np.tile(ROBE, (len(P), 1)), np.tile(ROBED, (len(P), 1)), np.clip(.6 * (vnoise(P, 12, 3) - .3) + .3 * ss(.02, -.1, P[:, 2]), 0, 1)); return mix(c, np.tile(EDGE, (len(P), 1)), edge(P))
    return f
BONES = []
def seg(n, a, b, r, mk=None): BONES.append((I(n), a, b, r, mk))
seg('hips', (-.08, .94, 0), (.08, .94, 0), .15); seg('spine', (0, 1.07, 0), (0, 1.19, 0), .14); seg('chest', (-.08, 1.35, 0), (.08, 1.35, 0), .17); seg('neck', (0, 1.52, -.01), (0, 1.6, 0), .07); seg('head', (0, 1.68, 0), (0, 1.84, 0), .1)
for s, x in (('L', 1), ('R', -1)):
    mk = (lambda sx: (lambda P: ss(-.02, .05, P[:, 0] * sx)))(x); mka = (lambda sx: (lambda P: ss(.13, .225, P[:, 0] * sx)))(x); mkl = (lambda sx: (lambda P: ss(-.05, .05, P[:, 0] * sx) * ss(1.02, .86, P[:, 1])))(x)
    a, f, h = pos[f'arm{s}'], pos[f'fore{s}'], pos[f'hand{s}']; d = ARM * [x, 1, 1]
    seg(f'clav{s}', (x * .08, 1.48, 0), (x * .15, 1.47, 0), .075, mk); seg(f'arm{s}', a + d * .05, f - d * .02, .07, mka); seg(f'fore{s}', f + d * .02, h - d * .01, .065, mka); seg(f'hand{s}', h + d * .03, h + d * .15, .06, mka)
    l, k, t = pos[f'leg{s}'], pos[f'shin{s}'], pos[f'foot{s}']; seg(f'leg{s}', l - [0, .06, 0], k + [0, .03, 0], .12, mkl); seg(f'shin{s}', k - [0, .03, 0], t + [0, .04, 0], .11, mkl); seg(f'foot{s}', t, t + [0, -.04, .15], .07, mkl)
HS, HC = .136, np.array([0, 1.755, .012])
def mouth(x): return -.43 - .10 * x
def face(p):
    x, y, z = p.T; d = ell(p, (0, .26, -.12), (.72, .80, .82)); d = smin(d, ell(p, (0, -.25, .14), (.54, .58, .56)), .2); d = smin(d, ell(p, (.36, -.10, .46), (.20, .15, .20)), .14)
    d = smin(d, poly(p, [(.06, .27, .73), (.28, .33, .70), (.52, .25, .46)], [.075, .08, .06]), .08); d = smax(d, -ell(p, (.285, .09, .80), (.19, .135, .20)), .09)
    d = smin(d, cap(p, (0, .25, .73), (0, -.10, .90), .060, .078), .07); d = smin(d, ell(p, (0, -.135, .93), (.085, .072, .085)), .05); d = smin(d, ell(p, (.083, -.155, .86), (.052, .050, .07)), .03); d = smax(d, -ell(p, (.046, -.2, .90), (.022, .015, .035)), .018)
    d = smin(d, ell(p, (0, -.40, .66), (.22, .14, .16)), .12); d = smin(d, ell(p, (0, -.66, .5), (.18, .15, .18)), .15)
    w = .010 * np.sin(y * 62) * ss(.34, .42, y) * ss(.66, .56, y) * ss(.4, .2, x) + .007 * np.sin(np.arctan2(y - .09, x - .46) * 9) * np.exp(-((np.hypot(x - .5, y - .07) - .07) / .05) ** 2)      # brow lines, smile lines at the eyes
    e = ell(p, (.74, .0, -.06), (.06, .24, .15), rot('y', -22)); e = smax(e, -ell(p, (.79, .02, .02), (.05, .16, .09), rot('y', -22)), .03); return smin(d + w * (z > .2), e, .05)
def beard(p):
    x, y, z = p.T; d = poly(p, [(.50, -.02, .18), (.49, -.30, .28), (.36, -.58, .42)], [.10, .15, .2]); d = smin(d, poly(p, [(0, -.62, .56), (0, -1.05, .60), (0, -1.65, .58), (0, -2.05, .55)], [.30, .36, .24, .05]), .2)
    d = smin(d, poly(p, [(.02, -.325, .84), (.17, -.40, .80), (.30, -.60, .68)], [.075, .078, .05]), .05)
    return d + .022 * np.sin(x * 34 + 5 * np.sin(y * 3.1) + z * 8) * ss(-.3, -.7, y)
def hair(p):
    x, y, z = p.T; d = ell(p, (0, .34, -.18), (.77, .80, .83)); d = smax(d, (z - .40 + .55 * ss(.45, .8, x)) * .8 + .35 * ss(.62, .2, y), .05); d = smin(d, ell(p, (0, -.2, -.55), (.55, .55, .34)), .2)
    b = ell(p, (0, 1.20, -.22), (.34, .28, .33)); a = np.arctan2(x, z + .22); b = b - .03 * np.sin(a * 2 + y * 26) ; d = smin(d, b, .09); return d + .014 * np.sin(np.arctan2(x, y - 1.1) * 40)
def head(P): p = P.copy(); p[:, 0] = ab(p[:, 0]); return np.minimum(np.minimum(face(p), beard(p)), hair(p))
def parts_(P): p = P.copy(); p[:, 0] = ab(p[:, 0]); return face(p), beard(p), hair(p)
def head_col(P, N):
    f, b, h = parts_(P); hh = np.minimum(b, h) < f + .002; x, y, z = ab(P[:, 0]), P[:, 1], P[:, 2]; L = len(P)
    c = mix(np.tile(SKIN, (L, 1)), np.tile(SKIN * V(1.05, .72, .62), (L, 1)), np.clip(ss(.28, .05, np.hypot(x - .38, y + .1)) * .5 + ss(.16, .05, np.hypot(x, y + .14)) * .4, 0, 1)); c = mix(c, np.tile(SKIND, (L, 1)), ss(.25, .15, np.hypot((x - .285) * .9, (y - .09) * 1.15)) * ss(.4, .55, z) * .7); c = mix(c, np.tile(SKIND * .25, (L, 1)), ss(.04, .018, np.hypot(x - .046, (y + .2) * 1.3)) * ss(.82, .87, z))
    c = mix(c, np.tile(LIP, (L, 1)), ss(.05, .03, ab(y + .47)) * ss(.2, .1, x) * ss(.65, .7, z)); g = mix(np.tile(HAIR, (L, 1)), np.tile(HAIRD, (L, 1)), np.clip(.75 * vnoise(P * V(3, .6, 3), 6, 2) - .1, 0, 1)); return mix(c, g, hh.astype(F))
def main():
    t0 = time.time(); parts = {}
    def add(k, v, n, t, c, W=None): parts[k] = dict(v=v.astype(F), n=n, t=t, c=c, **({'si': W[0], 'sw': W[1]} if W else {}))
    v, n, t = mesh(body, (-.7, -.01, -.25), (.7, 1.7, .25), .0058 * Q); add('body', v, n, t, body_col(v, n), weights(v, BONES))
    v, n, t = mesh(robe, (-.3, .08, -.24), (.3, 1.07, .24), .0055 * Q); add('robe', v, n, t, cloth_col(lambda P: ss(.17, .165, P[:, 1]))(v, n), weights(v, BONES))
    v, n, t = mesh(shawl, (-.32, .96, -.24), (.32, 1.66, .24), .0042 * Q); add('shawl', v, n, t, cloth_col(lambda P: 0 * P[:, 0])(v, n), weights(v, BONES))
    sc = .86
    for k in ('open', 'point', 'grip'):
        f, lo, hi = hn.hand(k); v, n, t = mesh(f, lo, hi, .0030 * Q); add('hand_' + k, (v - hn.pos['handL'].astype(F)) * sc, n, t, np.tile(SKIN, (len(v), 1)) * (.9 + .2 * vnoise(v, 50, 4))[:, None])
    v, n, t = mesh(head, (-1.0, -2.3, -1.15), (1.0, 1.7, 1.15), .0165 * Q); c = head_col(v, n); add('head', v, n, t, c)
    def region(P): f, b, h = parts_(P); return b, h, f
    def dens(P): b, h, f = region(P); return ((np.minimum(b, h) < f - .004)).astype(F)
    def flow(P, N):
        b, h, f = region(P); x, y, z = P.T; s = np.sign(x); w = ss(-.02, .02, h - b); bd = np.stack([x * .15 + .18 * np.sin(y * 4 + x * 7), -np.ones(len(P), F), .05 + 0 * x], 1)
        up = np.stack([-x * .9, 1.15 - y, -.22 - z], 1); k = (y > .95).astype(F); tw = np.stack([z + .22, 0 * x + .25, -x], 1) * 3; up = mix(up, tw, k); low = np.stack([x * .3, -1 + 0 * x, -.2 + 0 * x], 1); up = mix(up, low, ss(.25, -.1, y)); return mix(up, bd, w).astype(F)
    def leng(P): b, h, f = region(P); return np.where(b < h, .22 + .16 * ss(-.7, -1.3, P[:, 1]), np.where(P[:, 1] > .9, .16, .24 + .15 * ss(.1, -.4, P[:, 1])))
    fv, fn, ft, fc, fp = fur(v, n, t, c, int(60000 / Q), dens, flow, leng, .017, seed=8, lift=.16, tip=1.06, curl=.08); add('headHair', fv, fn, ft, fc)
    save(OUT, 'valmiki', parts, {'bones': [[a, b, list(map(float, c))] for a, b, c in B], 'headScale': HS, 'headCentre': HC.tolist(), 'arm': ARM.tolist()}); print('done %.1fs' % (time.time() - t0))
if __name__ == '__main__': main()
