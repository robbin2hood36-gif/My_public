"""Hanuman: original 3D design, sculpted with SDFs. +Z is front, +X is the character's left. Metres."""
import sys, time; from sdf import *
OUT = sys.argv[1]; Q = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0   # Q>1 = coarser
FUR, FURD, CREAM, SKIN, LIP, NOSE = map(hexc, ['#b5651f', '#7a3a12', '#f0c98c', '#dd9a78', '#a84f45', '#c07560'])
RED, REDD, GOLD, SAFF = map(hexc, ['#b3201c', '#6d0f14', '#e0a63a', '#e8892b'])
ab = np.abs
# ---------------------------------------------------------------- skeleton (bind pose)
B = [('hips', None, (0, 1.0, 0)), ('spine', 'hips', (0, 1.13, 0)), ('chest', 'spine', (0, 1.30, 0)), ('neck', 'chest', (0, 1.57, -.01)), ('head', 'neck', (0, 1.69, .0))]
ARM = V(.64, -.768, 0)
for s, x in (('L', 1), ('R', -1)):
    S = np.array([.292, 1.49, 0]); E_ = S + ARM * .305; W = E_ + ARM * .28
    B += [(f'clav{s}', 'chest', (x * .05, 1.50, 0)), (f'arm{s}', f'clav{s}', (x * S[0], S[1], 0)), (f'fore{s}', f'arm{s}', (x * E_[0], E_[1], 0)), (f'hand{s}', f'fore{s}', (x * W[0], W[1], 0))]
for s, x in (('L', 1), ('R', -1)):
    B += [(f'leg{s}', 'hips', (x * .115, .95, 0)), (f'shin{s}', f'leg{s}', (x * .13, .52, .015)), (f'foot{s}', f'shin{s}', (x * .135, .09, -.02))]
names = [b[0] for b in B]; pos = {b[0]: np.array(b[2], float) for b in B}; I = names.index

def body(P):
    p = P.copy(); p[:, 0] = ab(p[:, 0]); x, y, z = p.T          # symmetric
    d = ell(p, (0, 1.37, -.01), (.252, .25, .172))                 # rib cage
    d = smin(d, ell(p, (0, 1.13, 0), (.165, .2, .12)), .10)        # waist
    d = smin(d, ell(p, (0, .97, -.005), (.185, .13, .145)), .08)
    d = smin(d, ell(p, (.178, 1.34, -.05), (.1, .2, .095)), .07)     # lats
    d = smin(d, cap(p, (.03, 1.60, -.035), (.24, 1.515, -.02), .062, .06), .07)   # traps
    d = smin(d, cap(p, (0, 1.5, -.02), (0, 1.72, .005), .092, .083), .05)        # neck
    d = smin(d, ell(p, (.112, 1.43, .104), (.132, .092, .078), rot('z', 8)), .016)   # pecs
    for yy, r in ((1.285, .05), (1.20, .05), (1.115, .052)): d = smin(d, ell(p, (.05, yy, .098), (.05, r * .8, .038)), .014)   # abs
    d = smin(d, ell(p, (.145, 1.2, .055), (.045, .12, .06), rot('z', -10)), .03)   # obliques
    d = smin(d, ell(p, (.302, 1.495, .0), (.104, .116, .106), rot('z', 25)), .05)   # deltoid
    S, E_, W = V(.292, 1.49, 0), V(*(np.array([.292, 1.49, 0]) + ARM * .305)), V(*(np.array([.292, 1.49, 0]) + ARM * .585))
    d = smin(d, cap(p, S, E_, .074, .054), .03)
    m = S + V(*ARM) * .165; d = smin(d, cap(p, m + V(0, 0, .024) - V(*ARM) * .06, m + V(0, 0, .024) + V(*ARM) * .05, .056, .052), .014)   # biceps
    m = S + V(*ARM) * .15; d = smin(d, cap(p, m - V(0, 0, .03) - V(*ARM) * .07, m - V(0, 0, .025) + V(*ARM) * .07, .046, .038), .02)        # triceps
    d = smin(d, cap(p, E_, W, .047, .031), .02)
    m = E_ + V(*ARM) * .08; d = smin(d, ell(p, m + V(.008, 0, .008), (.058, .105, .06), rot('z', 39.8)), .03)   # forearm bulge
    # legs + feet
    d2 = cap(p, (.115, .93, 0), (.13, .52, .015), .1, .066); d2 = smin(d2, cap(p, (.13, .52, .015), (.135, .1, -.02), .06, .04), .03)
    d2 = smin(d2, ell(p, (.137, .37, -.022), (.056, .12, .06)), .03)
    d2 = smin(d2, cap(p, (.135, .055, -.055), (.15, .038, .1), .047, .042), .03)
    for k in range(5): d2 = smin(d2, cap(p, (.108 + k * .022, .03, .11), (.104 + k * .026, .02, .175 - abs(k - 1) * .008 - (k > 2) * .012), .02 if k else .024, .016), .012)
    d2 = smax(d2, -y, .01)
    return smin(d, d2, .05)
def body_col(P, N):
    x, y, z = ab(P[:, 0]), P[:, 1], P[:, 2]
    n = vnoise(P, 9, 1) * .6 + vnoise(P, 23, 2) * .4
    c = mix(np.tile(FUR, (len(P), 1)), np.tile(FURD, (len(P), 1)), np.clip(.55 * ss(.02, -.12, z) + .25 * (n - .4), 0, 1))
    belly = ss(.15, .05, x) * ss(.02, .075, z) * ss(.95, 1.05, y) * ss(1.62, 1.52, y); belly = np.maximum(belly, ss(.2, .1, x) * ss(.05, .1, z) * ss(1.34, 1.4, y) * ss(1.54, 1.47, y))
    c = mix(c, np.tile(CREAM, (len(P), 1)), belly * .85)
    c = mix(c, np.tile(SKIN, (len(P), 1)), ss(.055, .03, y) * .8)
    return c
BONES = []
def seg(n, a, b, r, mk=None): BONES.append((I(n), a, b, r, mk))
seg('hips', (-.1, .97, 0), (.1, .97, 0), .17); seg('spine', (0, 1.1, 0), (0, 1.22, 0), .16); seg('chest', (-.1, 1.38, 0), (.1, 1.38, 0), .2); seg('neck', (0, 1.58, -.01), (0, 1.66, 0), .09); seg('head', (0, 1.74, 0), (0, 1.9, 0), .12)
for s, x in (('L', 1), ('R', -1)):
    mk = (lambda sx: (lambda P: ss(-.02, .06, P[:, 0] * sx)))(x); mka = (lambda sx: (lambda P: ss(.17, .29, P[:, 0] * sx)))(x)
    a, f, h = pos[f'arm{s}'], pos[f'fore{s}'], pos[f'hand{s}']; d = ARM * [x, 1, 1]
    seg(f'clav{s}', (x * .1, 1.53, 0), (x * .2, 1.52, 0), .09, mk); seg(f'arm{s}', a + d * .05, f - d * .02, .09, mka); seg(f'fore{s}', f + d * .02, h - d * .01, .08, mka); seg(f'hand{s}', h + d * .03, h + d * .15, .07, mka)
    l, k, t = pos[f'leg{s}'], pos[f'shin{s}'], pos[f'foot{s}']; mkl = (lambda sx: (lambda P: ss(-.01, .04, P[:, 0] * sx) * ss(1.06, .9, P[:, 1])))(x)
    seg(f'leg{s}', l - [0, .06, 0], k + [0, .03, 0], .13, mkl); seg(f'shin{s}', k - [0, .03, 0], t + [0, .04, 0], .1, mkl); seg(f'foot{s}', t, t + [0, -.04, .15], .08, mkl)

# ---------------------------------------------------------------- dhoti (one gathered cloth leg each, draped), skinned with the legs
def dhoti(P):
    x0 = P[:, 0]; d = None
    for x in (1, -1):
        q = P - V(x * .122, 0, 0); ang = np.arctan2(q[:, 0], q[:, 2]); y = P[:, 1]
        pl = (.0075 * np.sin(ang * 15 + y * 5 + 1.4 * np.sin(y * 11)) + .004 * np.sin(ang * 31 + y * 9)) * ss(.98, .8, y)
        sw = .010 * np.sin(y * 34 + 2.2 * np.sin(ang * 2)) * ss(.55, .38, y)
        e = cap(P, (x * .11, .95, 0), (x * .128, .56, .012), .126, .118); e = smin(e, cap(P, (x * .128, .56, .012), (x * .134, .30, -.008), .116, .092), .05)
        e = smin(e, cap(P, (x * .134, .30, -.008), (x * .134, .235, -.012), .072, .062), .03)
        e = e - pl - sw; d = e if d is None else smin(d, e, .05)
    w = ell(P, (0, .98, -.003), (.190, .15, .155)) - .004 * np.sin(np.arctan2(x0, P[:, 2]) * 24 + P[:, 1] * 30)
    d = smin(d, w, .05); d = smax(d, P[:, 1] - 1.055, .012); d = smax(d, .2 - P[:, 1], .01)
    return d
def dhoti_col(P, N):
    y = P[:, 1]; ang = np.arctan2(ab(P[:, 0]) - .125, P[:, 2])
    c = mix(np.tile(RED, (len(P), 1)), np.tile(REDD, (len(P), 1)), np.clip(.55 * (vnoise(P, 14, 3) - .3) + .35 * ss(.02, -.1, P[:, 2]), 0, 1))
    band = ss(.325, .318, y) * ss(.262, .268, y); return mix(c, np.tile(GOLD, (len(P), 1)), band)

# ---------------------------------------------------------------- hands: open / point / grip (built for the left hand, mirrored in code)
def hand(kind):
    H = pos['handL']; d = ARM; n = np.array([-.768, -.64, 0]); z = np.array([0, 0, 1.])     # n = palm normal, z = thumb side
    R = np.stack([z, n, d], 1).astype(F)        # local: x = thumb side, y = palm normal, z = along the fingers
    def f(P):
        p = (P - V(*H)) @ R
        o = cap(p, (0, 0, -.03), (0, 0, .03), .031, .033); o = smin(o, rbox(p, (0, .0, .065), (.043, .0175, .048), .016), .025)
        o = smin(o, ell(p, (.026, .012, .05), (.02, .017, .036)), .015)
        for k in range(4):
            x = .0325 - k * .0215; L = [.076, .085, .078, .060][k]; r = .0118 - .0008 * (k == 3); base = (x, 0, .108 - .004 * abs(k - 1.2)); fan = (k - 1.5) * -.10
            curl = {'open': .10 + .03 * k, 'point': .04 if k == 0 else 1.45, 'grip': 1.15}[kind]; a = 0; q = np.array(base); pts = [q.copy()]
            for L_, c_ in ((.45, curl), (.3, curl * 1.05), (.25, curl * .7)):
                a += c_; q = q + np.array([fan * L_ * L * np.cos(a), np.sin(a) * L * L_, np.cos(a) * L * L_]); pts.append(q.copy())
            o = smin(o, poly(p, pts, [r * 1.06, r, r * .94, r * .8]), .008)
        th = {'open': [(.032, .004, .03), (.062, .012, .062), (.074, .016, .094)], 'point': [(.032, .006, .03), (.05, .03, .064), (.026, .045, .088)], 'grip': [(.032, .006, .03), (.058, .034, .06), (.045, .058, .083)]}[kind]
        return smin(o, poly(p, th, [.0165, .0145, .011]), .014)
    lo = H + np.array([-.12, -.24, -.11]); hi = H + np.array([.2, .09, .15]); return f, lo, hi
def hand_col(P, N):
    p = P - V(*pos['handL']); al = p @ V(*ARM); pn = N @ V(-.768, -.64, 0)
    c = mix(np.tile(FUR * .95, (len(P), 1)), np.tile(SKIN, (len(P), 1)), np.clip(ss(.085, .12, al) * .75 + ss(.1, .6, pn), 0, 1))
    return c * (.9 + .2 * vnoise(P, 60, 4))[:, None]

# ---------------------------------------------------------------- head, in head units (1 unit = HS metres, origin = skull centre)
HS, HC = .158, np.array([0, 1.835, .015])
def mouth(x): return -.408 + .18 * x ** 2 + .85 * np.maximum(x - .13, 0) ** 1.6
def head(P):
    p = P.copy(); p[:, 0] = ab(p[:, 0]); x, y, z = p.T
    d = ell(p, (0, .28, -.12), (.80, .80, .84))
    d = smin(d, ell(p, (0, -.22, .12), (.66, .56, .62)), .22)                 # lower face
    d = smin(d, ell(p, (.43, -.16, .42), (.25, .22, .25)), .17)               # cheek bones
    d = smin(d, ell(p, (0, -.33, .54), (.36, .24, .30)), .17)                 # muzzle
    d = smin(d, ell(p, (.14, -.30, .69), (.165, .13, .145)), .12)              # muzzle pads
    d = smin(d, ell(p, (0, -.655, .47), (.22, .17, .22)), .16)                 # strong chin
    d = smin(d, cap(p, (.40, -.62, .22), (.60, -.25, -.02), .17, .18), .16)   # jaw line
    d = smin(d, poly(p, [(.07, .30, .74), (.32, .40, .69), (.58, .30, .44)], [.085, .095, .08]), .085)   # brow
    d = smax(d, -ell(p, (.325, .11, .84), (.215, .155, .22)), .09)            # eye sockets
    d = smin(d, cap(p, (0, .28, .73), (0, -.05, .86), .066, .078), .09)       # nose bridge
    d = smin(d, ell(p, (0, -.095, .895), (.092, .072, .085)), .05); d = smin(d, ell(p, (.080, -.118, .845), (.056, .046, .064)), .03)   # tip, wings
    d = smax(d, -ell(p, (.050, -.158, .890), (.024, .016, .04)), .02)          # nostrils
    my = mouth(x); fz = ss(.45, .6, z)
    d = smin(d, ell(p, (0, -.462, .775), (.145, .042, .055)), .06)              # lower lip
    d = d + .020 * np.exp(-((y - my) / .020) ** 2) * ss(.30, .18, x) * fz + .010 * np.exp(-((x - .29) / .03) ** 2 - ((y - my) / .035) ** 2) * fz      # mouth line, corner dimple
    d = d + .010 * np.exp(-(x / .028) ** 2) * ss(-.36, -.31, y) * ss(-.17, -.22, y) * fz
    e = ell(p, (.84, .03, -.08), (.09, .27, .20), rot('y', -24)); e = smax(e, -ell(p, (.905, .03, .03), (.07, .18, .12), rot('y', -24)), .04)
    return smin(d, e, .05)
def face_mask(p):
    x, y, z = ab(p[:, 0]), p[:, 1], p[:, 2]
    w = np.where(y > -.05, .60 - .55 * np.maximum(y - .18, 0) ** 1.1, .60 - .28 * np.maximum(-.05 - y, 0))
    wob = .05 * (vnoise(p, 5, 7) - .5)
    return ss(.09, -.04, x - w + wob) * ss(.52, .40, y - .12 * ss(.1, .3, x)) * ss(.08, .30, z) * ss(-.98, -.84, y)
def head_col(P, N):
    x, y, z = ab(P[:, 0]), P[:, 1], P[:, 2]; m = face_mask(P); L = len(P)
    c = mix(np.tile(FUR, (L, 1)), np.tile(FURD, (L, 1)), np.clip(.7 * ss(.0, -.6, z) + .3 * vnoise(P, 6, 5) - .1, 0, 1))
    c = mix(c, np.tile(CREAM, (L, 1)), np.clip(ss(.30, .0, ab(x - .72 + .12 * y)) * ss(-.25, .1, z) * ss(.55, .2, y) * .7 + ss(-.62, -.85, y) * ss(0, .3, z) * .7, 0, .85))
    sk = mix(np.tile(SKIN, (L, 1)), np.tile(SKIN * V(1.02, .74, .66), (L, 1)), np.clip(ss(.3, .05, np.hypot(x - .44, y + .12)) * .55 + ss(.16, .05, np.hypot(x, y + .12)) * .4, 0, 1))
    sk = mix(sk, np.tile(SKIN * .62, (L, 1)), ss(.28, .17, np.hypot((x - .325) * .9, (y - .11) * 1.15)) * ss(.4, .55, z) * .75)        # soft shade round the eyes
    my = mouth(x)
    lip = ss(.062, .035, ab(y - my + .022)) * ss(.25, .12, x) * ss(.6, .7, z); sk = mix(sk, np.tile(LIP, (L, 1)), lip * .55)
    sk = mix(sk, np.tile(LIP * .22, (L, 1)), ss(.017, .005, ab(y - my)) * ss(.31, .22, x) * ss(.5, .6, z) * .85)
    sk = mix(sk, np.tile(LIP * .2, (L, 1)), ss(.045, .02, np.hypot(x - .050, (y + .160) * 1.3)) * ss(.78, .83, z))
    c = mix(c, sk, m); inner = ss(.17, .1, np.hypot((x - .88) * .6, np.hypot(y - .03, z - .02) * .9)) * ss(.8, .84, x); return mix(c, np.tile(SKIN * .85, (L, 1)), inner)

def main():
    t0 = time.time(); parts = {}
    def add(name, m, sk=True, extra_fur=None):
        v, n, t, c = m; parts[name] = dict(v=v.astype(F), n=n, t=t, c=c, **({'si': sk[0], 'sw': sk[1]} if sk is not True and sk is not None else {}))
    v, n, t = mesh(body, (-.80, -.01, -.3), (.80, 1.80, .3), .0062 * Q); c = body_col(v, n); W = weights(v, BONES); add('body', (v, n, t, c), W)
    # coat: short fur, flows down the limbs
    def flow(P, N):
        s = np.sign(P[:, 0]); d = np.tile(V(0, -1, .05), (len(P), 1)); a = ss(.24, .32, ab(P[:, 0])) * (P[:, 1] > .9)
        return mix(d, np.stack([s * .64, np.full(len(P), -.768, F), np.zeros(len(P), F)], 1), a) + np.stack([s * .25 * (1 - a), 0 * a, 0 * a], 1).astype(F)
    dens = lambda P: ((P[:, 1] > .10) & ~((P[:, 1] < 1.03) & (P[:, 1] > .24))).astype(F) * ss(.03, .1, P[:, 1]) * (1 - .5 * ss(.17, .1, ab(P[:, 0])) * ss(.05, .1, P[:, 2]))
    n_ = int(110000 / Q); fv, fn, ft, fc, fp = fur(v, n, t, c, n_, dens, flow, lambda P: .015 + .012 * ss(0, -.1, P[:, 2]) + .018 * ss(.1, .0, ab(P[:, 0])) * ss(1.3, 1.5, P[:, 1]) * ss(0, .1, P[:, 2]), .0032, lift=.20)
    add('bodyFur', (fv, fn, ft, fc), weights(fp, BONES))
    v, n, t = mesh(dhoti, (-.34, .18, -.24), (.34, 1.07, .24), .0055 * Q); add('dhoti', (v, n, t, dhoti_col(v, n)), weights(v, BONES))
    for k in ('open', 'point', 'grip'):
        f, lo, hi = hand(k); v, n, t = mesh(f, lo, hi, .0030 * Q); add('hand_' + k, (v - pos['handL'].astype(F), n, t, hand_col(v, n)), None)
    v, n, t = mesh(head, (-1.1, -1.1, -1.1), (1.1, 1.2, 1.2), .0150 * Q); c = head_col(v, n); add('head', (v, n, t, c), None)
    def hflow(P, N):
        x, y, z = P.T; s = np.sign(x); d = np.stack([s * (.55 + .5 * ss(.2, .6, ab(x))), -.55 - .6 * ss(.4, -.6, y), -.75 * np.ones(len(P), F)], 1)
        ch = ss(-.55, -.8, y) * ss(.0, .3, z); return mix(d, np.stack([x * .6, np.full(len(P), -1., F), np.full(len(P), .1, F)], 1), ch).astype(F)
    hd = lambda P: (1 - ss(.05, .5, face_mask(P))) * (1 - .9 * ss(.74, .82, ab(P[:, 0])) * ss(.3, .2, ab(P[:, 1] - .03)) * (P[:, 2] > -.2)) * (P[:, 1] < .72)
    hl = lambda P: (.40 + .60 * ss(.0, .16, ab(P[:, 0]) - .58 + .3 * np.maximum(-.05 - P[:, 1], 0) + .6 * ss(.25, -.1, P[:, 2]))) * (.13 + .16 * ss(.45, .7, ab(P[:, 0])) * ss(.45, -.1, P[:, 1]) + .30 * ss(-.1, -.6, P[:, 2]) + .10 * ss(-.5, -.9, P[:, 1]))
    fv, fn, ft, fc, fp = fur(v, n, t, c, int(52000 / Q), hd, hflow, hl, .017, seed=5, lift=.42, tip=1.3, curl=.05); add('headFur', (fv, fn, ft, fc), None)
    save(OUT, 'hanuman', parts, {'bones': [[a, b, list(map(float, c))] for a, b, c in B], 'headScale': HS, 'headCentre': HC.tolist(), 'arm': ARM.tolist()})
    print('done %.1fs' % (time.time() - t0))
if __name__ == '__main__': main()
