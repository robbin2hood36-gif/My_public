"""MakeHuman base mesh (CC0 assets, github.com/makehumancommunity/makehuman) -> numpy.
Set MH_DATA to the 'makehuman/data' folder of a clone. Units are changed to metres, +Z front, +X = character's left."""
import os, json, numpy as np
D = os.environ.get('MH_DATA', 'build/makehuman/makehuman/data')
class Human:
    def __init__(s):
        V, T, F, Ft, G, g = [], [], [], [], [], None
        for l in open(f'{D}/3dobjs/base.obj'):
            p = l.split()
            if not p: continue
            if p[0] == 'v': V.append([float(x) for x in p[1:4]])
            elif p[0] == 'vt': T.append([float(x) for x in p[1:3]])
            elif p[0] == 'g': g = p[1]
            elif p[0] == 'f':
                q = [x.split('/') for x in p[1:]]; F.append([int(x[0]) - 1 for x in q]); Ft.append([int(x[1]) - 1 for x in q]); G.append(g)
        s.v0 = np.array(V); s.v = s.v0.copy(); s.vt = np.array(T); s.f = np.array(F); s.ft = np.array(Ft); s.g = np.array(G)
    def t(s, name, w):
        """add a morph target with weight w"""
        if abs(w) < 1e-6: return s
        p = f'{D}/targets/{name}.target'; I, X = [], []
        for l in open(p):
            if l[0] == '#' or not l.strip(): continue
            q = l.split(); I.append(int(q[0])); X.append([float(x) for x in q[1:4]])
        if I: s.v[np.array(I)] += w * np.array(X)
        return s
    def macro(s, race, age, muscle, weight, height=0, ideal=0):
        """race: dict, age: {'young':..,'old':..}, muscle/weight -1..1, height -1..1, ideal -1..1 (male)"""
        tri = lambda x, n: {f'min{n}': max(0, -x), f'average{n}': 1 - abs(x), f'max{n}': max(0, x)}
        for a, wa in age.items():
            for r, wr in race.items(): s.t(f'macrodetails/{r}-male-{a}', wa * wr)
            for m, wm in tri(muscle, 'muscle').items():
                for w, ww in tri(weight, 'weight').items():
                    k = wa * wm * ww
                    if k <= 0: continue
                    b = f'male-{a}-{m}-{w}'; s.t(f'macrodetails/universal-{b}', k)
                    s.t(f'macrodetails/height/{b}-{"max" if height > 0 else "min"}height', k * abs(height))
                    s.t(f'macrodetails/proportions/{b}-{"ideal" if ideal > 0 else "uncommon"}proportions', k * abs(ideal))
        return s
    def finish(s):
        """metres, feet on y=0"""
        b = s.f[s.g == 'body']; s.v *= .1; s.k = .1; s.v[:, 1] -= s.v[np.unique(b), 1].min(); s.v[:, 2] -= s.v[np.unique(b), 2].mean(); return s
    def delta(s, parts):
        """displacement of a mix of expression units, in metres"""
        d = np.zeros_like(s.v)
        for n, w in parts.items():
            for l in open(f'{D}/targets/expression/units/caucasian/{n}.target'):
                if l[0] == '#' or not l.strip(): continue
                q = l.split(); d[int(q[0])] += w * np.array([float(x) for x in q[1:4]])
        return d * s.k
    def joint(s, name): return s.v[np.unique(s.f[s.g == name])].mean(0)
    def part(s, *names):
        m = np.isin(s.g, names); f, ft = s.f[m], s.ft[m]; u, inv = np.unique(f, return_inverse=True); return s.v[u], inv.reshape(f.shape), s.vt, ft, u
def rig(h):
    """MakeHuman default skeleton: bone name -> (head, tail, parent) in metres and {bone: (idx, w)}"""
    k = json.load(open(f'{D}/rigs/default.mhskel')); J = {n: h.v[np.array(i)].mean(0) for n, i in k['joints'].items()}
    B = {n: (J[b['head']], J[b['tail']], b['parent']) for n, b in k['bones'].items()}; W = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']
    return B, {n: (np.array([x[0] for x in w], int), np.array([x[1] for x in w])) for n, w in W.items() if len(w)}
