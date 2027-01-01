"""python sculpt/cloth.py hanuman|valmiki <dir>   (needs: pip install bpy)
Garments are laid over the bind-pose body and settled with Blender's cloth solver, so the folds are real."""
import sys, time, bpy, numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
WHO, OUT = sys.argv[1], sys.argv[2]; T0 = time.time(); HAN = WHO == 'hanuman'; say = lambda *a: print(f'[{WHO} cloth {time.time() - T0:5.1f}s]', *a, flush=True)
Z = np.load(f'{OUT}/{WHO}_bind.npz'); v, f, n, w, names, bpos = [Z[k] for k in ('v', 'f', 'n', 'w', 'names', 'bpos')]; bi = {a: i for i, a in enumerate(names)}; J = lambda k: bpos[bi[k]]
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); nrm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9); yz = lambda p: np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1); zy = lambda p: np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def obj(name, p, q): me = bpy.data.meshes.new(name); me.from_pydata(yz(p).tolist(), [], q.tolist()); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); return o
keep = np.isin(np.arange(len(v)), np.unique(f[(v[f].mean(1)[:, 1] < 1.70)])); fb = f[(v[f].mean(1)[:, 1] < 1.70) & (np.abs(v[f].mean(1)[:, 0]) < (.33 if HAN else .29))]
BODY = obj('body', v, fb); BODY.modifiers.new('c', 'COLLISION'); BODY.collision.thickness_outer = .006; BODY.collision.cloth_friction = 12; tri = np.concatenate([fb[:, [0, 1, 2]], fb[:, [0, 2, 3]]]); BVH = BVHTree.FromPolygons([Vector(p) for p in v], tri.tolist())
def settle(name, p, q, pin, frames=40, shrink=0., mass=.25, bend=.6, stiff=14, selfc=False, damp=2.):
    o = obj(name, p, q); g = o.vertex_groups.new(name='pin'); 
    for k in np.where(pin > 0)[0]: g.add([int(k)], float(pin[k]), 'REPLACE')
    m = o.modifiers.new('cloth', 'CLOTH'); c = m.settings; c.quality = 6; c.mass = mass; c.tension_stiffness = c.compression_stiffness = stiff; c.shear_stiffness = stiff * .4; c.bending_stiffness = bend; c.air_damping = damp; c.tension_damping = c.compression_damping = 8; c.vertex_group_mass = 'pin'; c.pin_stiffness = 1; c.shrink_min = c.shrink_max = -shrink; k = m.collision_settings; k.distance_min = .005; k.collision_quality = 3; k.use_self_collision = selfc; k.self_distance_min = .004; m.point_cache.frame_end = frames + 1
    for i in range(1, frames + 1): S.frame_set(i)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); r = np.empty(len(e.vertices) * 3); e.vertices.foreach_get('co', r); r = zy(r.reshape(-1, 3)); bpy.data.objects.remove(o); say(name, len(p), 'verts settled, moved', round(float(np.linalg.norm(r - p, axis=1).mean()) * 100, 1), 'cm'); return r
def cast(c, d, R=.6):
    """first body surface met from outside towards the centre line"""
    o = Vector(c + d * R); h = BVH.ray_cast(o, Vector(-d), R); return np.array(h[0]) if h[0] else c + d * .05
def grid(nu, nv, closed): i = np.arange(nv - 1)[:, None] * nu; j = np.arange(nu if closed else nu - 1)[None]; a = i + j; b = i + (j + 1) % nu; return np.stack([a, b, b + nu, a + nu], -1).reshape(-1, 4)
OUTP = {}
hip = J('hipsL') if 'hipsL' in bi else J('legL')
if HAN:
    WA, CU = 1.165, .375; legs = (w[:, bi['legL']] + w[:, bi['legR']] + w[:, bi['shinL']] + w[:, bi['shinR']] + w[:, bi['hips']] + w[:, bi['spine']]); c = v[f].mean(1); sel = (c[:, 1] < WA) & (c[:, 1] > CU) & (np.abs(c[:, 0]) < .36) & (legs[f].mean(1) > .5); q = f[sel]; u, inv = np.unique(q, return_inverse=True); q = inv.reshape(-1, 4); p, N = v[u].copy(), n[u].copy()
    for _ in range(10):                                     # smooth normals so that the cloth does not copy the anatomy
        A = np.zeros_like(N); k = np.zeros(len(N)); [(np.add.at(A, q[:, i], N[q].mean(1)), np.add.at(k, q[:, i], 1)) for i in range(4)]; N = nrm(A / np.maximum(k, 1)[:, None])
    exec(open(__file__.replace('cloth.py', 'build.py')).read().split('#cc>')[1].split('#<cc')[0], G := dict(np=np, sp=__import__('scipy.sparse', fromlist=['x']))); M_, q2, _ = G['cc'](len(p), q, np.zeros((len(q), 4, 2))); side0 = (w[u, bi['legL']] + w[u, bi['shinL']] - w[u, bi['legR']] - w[u, bi['shinR']]); p, N, side0, q = M_ @ p, nrm(M_ @ N), M_ @ side0, q2
    y = p[:, 1]; off = np.interp(y, [CU, CU + .03, CU + .14, .62, .85, 1.0, 1.10, WA], [.010, .020, .060, .062, .052, .032, .012, .007]); side = np.where(side0 >= 0, 1, -1); p += N * off[:, None]; leg = ss(.98, .93, y); ax = p[:, 0] * side; p[:, 0] = np.where(leg > 0, side * np.maximum(ax, .010 * leg), p[:, 0])
    pin = np.maximum(ss(WA - .045, WA - .02, y), ss(CU + .028, CU + .012, y)); a0 = p.copy(); r = settle('dhoti', p, q, pin, 34, shrink=.24, bend=.22, stiff=11, mass=.20); cx = np.where(y < .93, side * np.interp(y, [.4, .9], [J('shinL')[0], J('legL')[0]]), 0); cz = np.interp(y, [.4, .9], [J('shinL')[2], J('legL')[2]]); ang = np.arctan2(a0[:, 0] - cx, a0[:, 2] - cz); OUTP['dhoti'] = (r, q, np.stack([ang / 6.2832 * np.where(y < .93, 3, 5), (y - CU)], 1), 0); Y0 = y.copy()
else:
    WA, HEM = 1.035, .060; NU, NV = 300, 84; th = np.arange(NU) / NU * 2 * np.pi; rows = []; uv = []; bt = v[(np.abs(v[:, 1] - WA) < .012) & (np.abs(v[:, 0]) < .19)]; TX, TZ, TC = np.abs(bt[:, 0]).max() + .007, (bt[:, 2].max() - bt[:, 2].min()) / 2 + .007, (bt[:, 2].max() + bt[:, 2].min()) / 2
    for j in range(NV):
        s = j / (NV - 1); y = WA + (HEM - WA) * s; cz = np.interp(y, [.08, .5, 1.0], [J('footL')[2] + .03, J('shinL')[2], TC]); rx = np.interp(y, [.05, .5, .85, .95, 1.04], [.205, .195, .200, .186, TX]) ; rz = np.interp(y, [.05, .5, .85, .95, 1.04], [.150, .135, .142, .138, TZ]); fr = np.exp(-(((th + np.pi) % (2 * np.pi) - np.pi) / .55) ** 2); pl = (.5 + .5 * s) * (.020 * fr * np.sin(th * 19) + .008 * (1 - fr) * np.sin(th * 15 + 1.1 * np.sin(s * 3))); k = 1 + .10 * fr * s
        if s < .02: pl = pl * .3
        rows.append(np.stack([np.sin(th) * (rx + pl), np.full(NU, y), cz + np.cos(th) * (rz * k + pl)], 1)); uv.append(np.stack([th / (2 * np.pi) * 5, np.full(NU, y - HEM)], 1))
    p = np.concatenate(rows); q = grid(NU, NV, True)[:, ::-1]; y = p[:, 1]; r = settle('dhoti', p, q, ss(WA - .05, WA - .02, y), 40, shrink=.02, bend=.8, stiff=12, mass=.3); OUTP['dhoti'] = (r, q, np.concatenate(uv), 0)
    # uttariya: left shoulder -> across the chest -> right waist -> up the back
    sh = J('armL') + np.array([-.075, .035, .0]); rt = np.array([-.145, J('spine')[1] - .015, J('spine')[2] + .02]); M = 170; K = 44; P = []; U = []; ctr = lambda y: np.array([0, y, np.interp(y, [1.0, 1.2, 1.45], [J('hips')[2] + .02, J('spine')[2] + .03, J('chest')[2] + .02])])
    for j in range(M):
        a = j / M * 2 * np.pi; fx = np.cos(a); front = np.sin(a); cen = np.array([sh[0] * (1 + fx) / 2 + rt[0] * (1 - fx) / 2, sh[1] * (1 + fx) / 2 + rt[1] * (1 - fx) / 2, 0]); wd = .050 + .085 * ss(1, -.2, fx) * (1 - .25 * ss(-.3, -1, fx)); dr = nrm(np.array([-(rt - sh)[1], (rt - sh)[0], 0]))
        for i in range(K):
            s = i / (K - 1) * 2 - 1; c = cen + dr * s * wd * (1 if front > 0 else 1); c[2] = ctr(c[1])[2]; d = nrm(np.array([c[0] * 1.2 + .25 * fx, .75 * ss(.55, 1., fx), front * 1.0 + 1e-3])); h = cast(np.array([c[0] * .55, c[1] - .02, c[2]]), d); nn = d; P.append(h + nn * (.013 + .010 * np.cos(s * 3.1416 * 5.5 + .5 * np.sin(a * 2)) * (1 - .3 * s * s))); U.append([j / M * 6, (s + 1) * .5 * .32])
    p = np.array(P); i = np.arange(M)[:, None] * K; i2 = ((np.arange(M) + 1) % M)[:, None] * K; j = np.arange(K - 1)[None]; q = np.stack([i + j, i + j + 1, i2 + j + 1, i2 + j], -1).reshape(-1, 4); a = np.repeat(np.arange(M) / M * 2 * np.pi, K); r = settle('shawl', p, q, .9 * ss(.90, .97, np.cos(a)), 26, shrink=.0, bend=1.2, stiff=16, mass=.25); OUTP['shawl'] = (r, q, np.array(U), 1)
np.savez_compressed(f'{OUT}/{WHO}_cloth.npz', **{f'{k}_{a}': x for k, t in OUTP.items() for a, x in zip(('v', 'f', 'uv', 'kind'), t)}, **({'dhoti_y0': Y0} if HAN else {})); say('saved')
