"""Synth soundtrack for the 30s Samudra Manthan v2 (dark 3D diorama cut) (no samples, pure numpy).
drone + shankh + ocean + pull drums + rope swells + Vasuki hiss + sink rumble + Kurma chimes + riser + impact."""
import numpy as np, wave, sys
SR = 44100; DUR = 30.0; N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)
L = np.zeros(N); Rch = np.zeros(N)

def env(a, b, att=.05, rel=.3):
    e = np.clip((t - a) / max(att, 1e-4), 0, 1) * np.clip((b - t) / max(rel, 1e-4), 0, 1)
    e[(t < a) | (t > b)] = 0
    return e

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    return np.fft.irfft(X * m, len(x))

def add(sig, gain=1., pan=0.):
    global L, Rch
    L += sig * gain * (1 - max(0, pan)); Rch += sig * gain * (1 + min(0, pan))

def seg(a, b):
    x = np.clip((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)

# 1. tanpura-like drone (D + A), with slow shimmer
dr = np.zeros(N)
for f0, g in [(73.42, 1), (110.0, .7), (146.83, .5)]:
    for h in range(1, 9):
        dr += g / h ** 1.2 * np.sin(2 * np.pi * f0 * h * t + h * .7) * (0.7 + 0.3 * np.sin(2 * np.pi * (.13 + h * .031) * t + h))
dr *= seg(0, 2.5) * (1 - seg(26.7, 27.4) * .7) * (1 - seg(29.2, 30))
add(dr / np.max(np.abs(dr)), .16)

# 2. shankh (conch) at the title
sh_env = env(.3, 3.4, att=.6, rel=1.0)
f = 233 * (1 + .03 * seg(.3, 1.0)) * (1 + .006 * np.sin(2 * np.pi * 5.2 * t))
ph = 2 * np.pi * np.cumsum(f) / SR
sh = sum(np.sin(ph * h) / h ** 1.6 for h in range(1, 12))
add(sh * sh_env, .22)

# 3. ocean bed (filtered noise, swells)
oc = band(rng.standard_normal(N), 60, 900)
oc /= np.max(np.abs(oc)); oc *= (0.55 + 0.45 * np.sin(2 * np.pi * .18 * t)) * seg(0, 1.5) * (1 - seg(29, 30))
add(oc, .16, -.2); add(np.roll(oc, 9000), .16, .2)

# 4. churning: drum on every direction change + rope swell
PER = 2.4
k = 0
while True:
    tk = 4.8 + k * PER / 2
    if tk > 18.0: break
    i0 = int(tk * SR); n = int(.9 * SR); tt = np.arange(n) / SR
    fdrop = 48 + 60 * np.exp(-tt * 18)
    boom = np.sin(2 * np.pi * np.cumsum(fdrop) / SR) * np.exp(-tt * (4.2 if k % 2 == 0 else 6))
    click = band(rng.standard_normal(n), 800, 4000) * np.exp(-tt * 60) * .4
    seg_ = (boom + click)[: N - i0]
    g = .55 if k % 2 == 0 else .4
    L[i0:i0 + len(seg_)] += seg_ * g; Rch[i0:i0 + len(seg_)] += seg_ * g
    # rope swell (whoosh) between drums
    sw_n = int(1.1 * SR); stt = np.arange(sw_n) / SR
    wh = band(rng.standard_normal(sw_n), 300, 2500) * np.sin(np.pi * stt / 1.1) ** 2
    j0 = i0 + int(.05 * SR); wh = wh[: max(0, N - j0)]
    p = -.5 if k % 2 == 0 else .5
    L[j0:j0 + len(wh)] += wh * .05 * (1 - max(0, p)); Rch[j0:j0 + len(wh)] += wh * .05 * (1 + min(0, p))
    k += 1

# 5. Vasuki hiss (phunkaar) in the asura shot
hs = band(rng.standard_normal(N), 3000, 9000)
br = np.clip(np.sin(2 * np.pi * t / 3.2), 0, 1) ** 2
add(hs * br * env(9.6, 12.8, .2, .3), .11, -.5)
# rope creak + strain in the insert shot
cr = band(rng.standard_normal(N), 180, 1400) * (np.abs(np.sin(2 * np.pi * t / 2.4)) ** 6)
add(cr * env(15.8, 18.3, .2, .3), .11, .2)

# 6. mountain sinking rumble + descending tone
rum = band(rng.standard_normal(N), 25, 140); rum /= np.max(np.abs(rum))
add(rum * env(18.2, 20.5, .3, .5), .5)
fd = 180 * (1 - .5 * seg(18.3, 20.2)); add(np.sin(2 * np.pi * np.cumsum(fd) / SR) * env(18.3, 20.4, .2, .4), .08)

# 7. Kurma / Narayan divine chimes (rising arpeggio)
notes = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0, 1174.66]
for i, fr in enumerate(notes):
    a = 20.9 + i * .22; i0 = int(a * SR); n = int(2.5 * SR); tt = np.arange(n) / SR
    bell = (np.sin(2 * np.pi * fr * tt) + .4 * np.sin(2 * np.pi * fr * 2.76 * tt) + .2 * np.sin(2 * np.pi * fr * 5.4 * tt)) * np.exp(-tt * 2.2)
    bell = bell[: N - i0]; p = -.4 + .8 * i / len(notes)
    L[i0:i0 + len(bell)] += bell * .07 * (1 - max(0, p)); Rch[i0:i0 + len(bell)] += bell * .07 * (1 + min(0, p))
pad = sum(np.sin(2 * np.pi * f0 * t) for f0 in [293.66, 440.0, 587.33]) * env(20.9, 25.0, 1.0, 1.2)
add(pad, .04)

# 8. riser into the Halahal reveal + impact + poison drone
rz = band(rng.standard_normal(N), 400, 6000) * seg(24.8, 27.25) ** 2 * (t < 27.3)
add(rz, .12)
fr = 120 + 600 * seg(24.8, 27.25) ** 2
add(np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(24.8, 27.3, .5, .05), .06)
i0 = int(27.3 * SR); n = N - i0; tt = np.arange(n) / SR
imp = np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-tt * 10)) / SR) * np.exp(-tt * 1.6) + band(rng.standard_normal(n), 60, 3000) * np.exp(-tt * 7) * .7
L[i0:] += imp * .7; Rch[i0:] += imp * .7
poison = sum(np.sin(2 * np.pi * f0 * t + f0) for f0 in [61.7, 65.4, 92.5, 98.0]) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)) * env(27.3, 30, .05, 1.2)
add(poison, .07)

# temple gong at the crane-down reveal
i0 = int(0.4 * SR); n = int(4 * SR); tt = np.arange(n) / SR
gong = sum(np.sin(2 * np.pi * f * tt + f) * a for f, a in [(98, 1), (147.5, .6), (201, .4), (262, .25), (331, .15)]) * np.exp(-tt * .9)
L[i0:i0 + n] += gong * .1; Rch[i0:i0 + n] += gong * .1
# fire crackle under the wide / asura shots
cr2 = (rng.random(N) > .9993).astype(float) * rng.standard_normal(N)
cr2 = band(cr2, 1500, 7000) * 6
add(cr2 * (env(0, 15.8, .5, .3) + env(25.2, 27.3, .1, .1)), .12, -.3)

# simple room reverb
def verb(x):
    y = x.copy()
    for d, g in [(.031, .35), (.047, .3), (.071, .25), (.113, .2), (.167, .14)]:
        n = int(d * SR); y[n:] += x[:-n] * g
    return y
L = verb(L); Rch = verb(Rch)
mx = max(np.max(np.abs(L)), np.max(np.abs(Rch)))
L = L / mx * .89; Rch = Rch / mx * .89
fade = 1 - seg(29.3, 30.0); L *= fade; Rch *= fade
out = sys.argv[1] if len(sys.argv) > 1 else 'samudra-manthan-v3.wav'
data = (np.stack([L, Rch], 1) * 32767).astype(np.int16)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
print('wrote', out)
