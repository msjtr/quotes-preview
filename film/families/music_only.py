"""Original music bed + sound effects for the Tera video (60 s, 48 kHz stereo).
Everything is synthesised here, so there are no third-party rights in the track."""
import json, numpy as np, wave
SR = 48000; DUR = 71.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
d = json.load(open('/home/claude/tvid/work/timeline4.json')); T = d['T']
L = np.zeros(N); R = np.zeros(N)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N or j <= i: return
    s = sig[:j - i] * gain
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))

def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e

def lp(x, cutoff):  # one-pole low-pass
    a = np.exp(-2 * np.pi * cutoff / SR); y = np.empty_like(x); acc = 0.0
    for k in range(len(x)): acc = (1 - a) * x[k] + a * acc; y[k] = acc
    return y

def hz(m): return 440 * 2 ** ((m - 69) / 12)

BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT
# progression (A minor -> F -> C -> G), MIDI chords
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
BASS = [45, 41, 48, 43]

def pad(notes, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for m in notes:
        for det in (-0.08, 0.0, 0.09):
            f = hz(m + 12) * (1 + det / 100)
            s += np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 0.3) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    s /= (len(notes) * 3 * 1.5)
    trem = 0.85 + 0.15 * np.sin(2 * np.pi * 0.25 * t)
    return s * trem * env(n, 0.9, 1.2)

def pluck(m, dur=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m + 12)
    s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 7)
    return s * env(n, 0.004, 0.05)

def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)

def hat():
    n = int(0.06 * SR); x = rng.standard_normal(n); x = x - lp(x, 6000)
    return x * np.exp(-np.arange(n) / SR * 70) * 0.5

def bass(m, dur):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m - 12)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)) * env(n, 0.02, 0.3)

# ---------- music ----------
END = T['END']['t0']; GROOVE0 = T['FAM']['t0']
t = 0.0; bar = 0
while t < DUR - 1.0:
    c = bar % 4
    level = 0.8
    add(pad(CH[c], BAR + 0.8), t, 0.22 * level)
    if True:   # arpeggio throughout
        arp = CH[c] + [CH[c][0] + 12]
        for k in range(8):
            tt = t + k * BEAT / 2
            if tt < DUR - 1.0: add(pluck(arp[[0, 1, 2, 3, 2, 1, 2, 3][k]]), tt, 0.07 if t < GROOVE0 else 0.09, pan=(-0.4 if k % 2 else 0.4))
    if t >= GROOVE0 and t < END:  # groove in the product section
        add(bass(BASS[c], BAR), t, 0.16)
        for k in range(4):
            add(kick(), t + k * BEAT, 0.30 if k % 2 == 0 else 0.18)
            add(hat(), t + k * BEAT + BEAT / 2, 0.10, pan=0.3)
    elif T['HOOK'][1][0] <= t < GROOVE0:
        add(bass(BASS[c], BAR), t, 0.10)
    t += BAR; bar += 1

# splash shimmer + logo chime
def chime(m, dur=1.6):
    n = int(dur * SR); tt = np.arange(n) / SR; f = hz(m + 24)
    return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.01 * f * tt)) * np.exp(-tt * 2.6)
for base in (0.3, END + 0.3):
    for k, m in enumerate([69, 72, 76, 81]): add(chime(m), base + k * 0.18, 0.06, pan=-0.3 + 0.2 * k)

# riser into "لا تشيل هم" and an impact
n = int(1.6 * SR); x = rng.standard_normal(n); x = x - lp(x, 1500)
add(x * np.linspace(0, 1, n) ** 2 * 0.12, T['HOOK'][2][0] - 1.6)
add(kick() * 1.4 + 0.3 * np.concatenate([lp(rng.standard_normal(int(0.35 * SR)), 300)]), T['HOOK'][2][0], 0.55)

# end resolve
add(pad([57, 60, 64, 69], 10.0), END, 0.26)
for k, m in enumerate([64, 69, 72, 76]): add(chime(m, 2.2), END + 0.25 + k * 0.14, 0.05)


# ---------- master ----------
mix = np.stack([L, R], 1)
fade = np.ones(N); fn = int(0.8 * SR); fade[-fn:] = np.linspace(1, 0, fn); mix *= fade[:, None]
peak = np.abs(mix).max(); mix = mix / peak * 10 ** (-1.5 / 20)
pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
with wave.open('/home/claude/tvid/out/music_only.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', peak)
