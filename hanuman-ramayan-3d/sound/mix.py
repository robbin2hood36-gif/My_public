"""python sound/mix.py <sounds folder> out.wav : score and effects for the film, all from CC0 recordings (see sound/CREDITS.md)"""
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SND, OUT = sys.argv[1], sys.argv[2]; SR = 48000; DUR = 66.0; N = int(SR * DUR); rng = np.random.default_rng(5)
ORDER = dict(hook=2.5, hookFace=2.3, crane=4, back=3.2, nail=3.8, devote=2.9, reveal=3.5, steps=2.6, sage=2.9, book=2.8, tear=4.2, smile=2.5, lift=4, fly=4.2, cast=4.6, sink=3.9, honour=3.6, ram=4.3, end=4.2); T = {}; t = 0
for k, d in ORDER.items(): T[k] = t; t += d
T['stop'] = t
def load(n, rate=1.0):
    q = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SND}/{n}.ogg', '-ac', '2', '-ar', str(int(SR / rate)), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(q, np.float32).reshape(-1, 2).astype(float)
def tonic(x):
    """strongest pitch class of a recording, as semitones above C"""
    m = x.mean(1)[:SR * 20]; f = np.fft.rfftfreq(len(m), 1 / SR); a = np.abs(np.fft.rfft(m * np.hanning(len(m)))); k = (f > 60) & (f < 1200); pc = (12 * np.log2(f[k] / 261.626)) % 12; h = np.histogram(pc, 120, (0, 12), weights=a[k] ** 2)[0]; h = np.convolve(np.r_[h[-3:], h, h[:3]], np.ones(7), 'valid'); return h.argmax() / 10
def fade(x, a, b): n = len(x); e = np.ones(n); a, b = min(int(a * SR), n), min(int(b * SR), n); e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; e[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2; return x * e[:, None]
def filt(x, lo=None, hi=None):
    if lo: x = sosfilt(butter(2, lo, 'hp', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(2, hi, 'lp', fs=SR, output='sos'), x, axis=0)
    return x
mix = np.zeros((N, 2)); wet = np.zeros((N, 2)); duck = np.zeros(N)
def put(x, at, db, send=.0, src=0, ln=None, a=.01, b=.2, pan=0):
    x = x[int(src * SR):]; x = x[:int(ln * SR)] if ln else x; x = fade(x / (np.sqrt((x ** 2).mean()) + 1e-9) * .1, a, b) * 10 ** (db / 20) * [min(1, 1 - pan), min(1, 1 + pan)]; i = int(at * SR); x = x[:max(0, N - i)]; mix[i:i + len(x)] += x; wet[i:i + len(x)] += x * send
def loop(x, n):
    f = int(1.5 * SR); o = x.copy()
    while len(o) < n: o = np.concatenate([o[:-f], fade(o[-f:], 0, 1.5) + fade(x[:f], 1.5, 0), x[f:]])
    return o[:n]
def noise(sec, lo, hi, swell):
    x = filt(rng.normal(size=(int(sec * SR), 2)), lo, hi); u = np.linspace(0, 1, len(x)); return x * np.interp(u, *zip(*swell))[:, None]
I, F = 'indian/', 'sfx/'; dr = load(I + 'drone_tanpura_a'); base = tonic(dr); print('tonic tanpura', base)
def tuned(n, steps=(0, 5, 7)):
    """melody moved to the nearest Sa, Ma or Pa of the tanpura"""
    x = load(n); p = tonic(x); d = min((((base + s - p + 6) % 12 - 6) for s in steps), key=abs); print(n, 'pitch', p, 'shift', round(d, 2)); return load(n, 2 ** (d / 12))
# beds
put(loop(dr, N), 0, -7, .15, a=.6, b=2.5); put(loop(tuned(I + 'drone_harmonium', (0,)), N), T['crane'], -17, .1, ln=T['end'] - T['crane'] + 4, a=2, b=3)
W = lambda a, b, db, lo=180, hi=900: put(noise(b - a, lo, hi, [(0, .5), (.3, 1), (.55, .6), (.8, 1), (1, .5)]), a, db, a=.5, b=.6)
W(0, T['crane'] + .2, -14); W(T['crane'] - .2, T['fly'] + .2, -20, 250, 1400); W(T['fly'], T['cast'] + .3, -11, 200, 1500)
sea = lambda a, b, db: put(noise(b - a, 90, 1100, [(k / 12, .45 + .55 * (k % 2)) for k in range(13)]), a, db, a=.4, b=.6); sea(0, T['crane'], -13); sea(T['cast'], T['sink'] + .1, -9); sea(T['honour'], T['stop'], -15)
# the story
put(load(F + 'riser_soft'), .2, -12, .3); put(load(F + 'boom_deep'), 1.85, -5, .3); put(load(F + 'thunder_rumble'), 1.9, -14, .3); put(load(F + 'hit_low'), T['hookFace'], -11, .3, b=1)
put(load(I + 'conch_call'), T['crane'] - .15, -7, .5, ln=5.5, a=.15, b=2); put(load(I + 'bell_temple'), T['crane'] + .6, -13, .4, ln=7, b=3)
fl = tuned(I + 'bansuri_phrases'); put(fl, T['back'], -8, .55, ln=9.8, a=.4, b=1.6)
for k in range(5): put(filt(load(F + 'chop'), 900), T['nail'] + .35 + k * .62, -21, .5, pan=.2)
put(load(I + 'bell_shiva'), T['reveal'], -10, .5, ln=7, b=3.5); put(load(F + 'swish_soft'), T['reveal'] - .1, -16, .3)
for k in range(3): put(filt(load(F + 'thud_soft'), None, 1400), T['steps'] + .35 + k * .873, -12, .15, pan=-.15 + .1 * k)
sr_ = tuned(I + 'sarangi_phrase'); put(sr_, T['book'] + .6, -7.5, .5, ln=8.3, a=.5, b=2)
put(tuned(I + 'sitar_pluck', (0, 7)), T['smile'] + .5, -9, .5)
put(load(F + 'riser_soft'), T['lift'] - .2, -11, .3); put(load(F + 'thunder_rumble'), T['lift'] + .1, -13, .3); put(load(F + 'hit_low'), T['lift'] + 2.1, -7, .3, b=1.2); put(load(I + 'dhol_beat'), T['lift'] + .9, -13, .2, ln=T['cast'] - T['lift'] + .8, a=.5, b=1)
for a in (.1, 2.1): put(load(F + 'whoosh_slit'), T['fly'] + a, -14, .2, pan=.3 - a * .25)
put(load(I + 'conch_dark'), T['fly'] + .4, -12, .5, ln=5, a=.4, b=2)
# throw, splash, the deep
rel, hit = T['cast'] + .34 * 4.6, T['cast'] + .62 * 4.6
put(load(F + 'whoosh_slit'), rel - .25, -7, .3, pan=-.2); put(load(F + 'boom_deep'), hit, -1, .3); put(load(F + 'hit_low'), hit, -5, .3, b=1)
put(noise(2.4, 250, 6500, [(0, 0), (.02, 1), (.15, .55), (.5, .18), (1, 0)]), hit, -3, .25, a=.005, b=.8)
put(noise(ORDER['sink'] + .4, 40, 320, [(0, .6), (.3, 1), (1, .5)]), T['sink'] - .1, -7, .2, a=.3, b=.8)
for k in range(34):                                    # rising bubbles
    at = T['sink'] + .1 + 3.5 * rng.random() ** 1.4; d = .05 + .09 * rng.random(); f0 = 260 + 620 * rng.random(); q = np.arange(int(d * SR)) / SR; b_ = np.sin(2 * np.pi * (f0 * q + f0 * 1.8 * q ** 2)) * np.exp(-q * 26); put(np.stack([b_, b_], 1), at, -28, .5, a=.004, b=.03, pan=rng.uniform(-.5, .5))
put(tuned(I + 'bansuri_low'), T['sink'] + .5, -9, .6, ln=8, a=.6, b=2.5)
put(load(I + 'bell_temple'), T['ram'] + .2, -11, .5, ln=8.2, b=3); put(tuned(I + 'bansuri_phrases'), T['ram'] + .6, -8.5, .6, ln=7.5, a=.4, b=2.4)
put(load(I + 'conch_call'), T['end'] - .2, -11, .5, ln=4.3, a=.2, b=1.5)
# one hall for everything
n = int(2.6 * SR); ir = filt(rng.normal(size=(n, 2)), 180, 5200) * np.exp(-np.arange(n) / SR * 2.5)[:, None]; ir[:int(.018 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0)); rv = np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
x = filt(mix + rv * .8, 28); x = fade(x, .05, 1.6)
def write(x, p):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', p], input=x.astype(np.float32).tobytes(), check=True)
def measure(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1]; g = lambda k: float(e.split(k)[1].split()[0]); return g('I:'), g('Peak:')
def limit(x, c=.80):
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    p = np.abs(x).max(1); g = np.minimum(1, c / np.maximum(maximum_filter1d(p, 480), 1e-9)); return x * uniform_filter1d(g, 480)[:, None]
write(x, OUT); l, p = measure(OUT); y = x
for _ in range(3): y = limit(y * 10 ** ((-14 - l) / 20)); write(y, OUT); l, p = measure(OUT); print('loudness %.1f LUFS, true peak %.1f dBTP' % (l, p))
