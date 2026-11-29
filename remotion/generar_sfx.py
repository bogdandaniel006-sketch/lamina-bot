"""Efectos de sonido sintetizados (sin descargas): pop, whoosh, ding, paso, golpe y una base musical suave."""
import numpy as np, wave, sys
SR = 44100
def save(n, x):
    x = np.clip(x, -1, 1); d = (x * 32767).astype(np.int16)
    with wave.open(f"public/sfx/{n}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
t = lambda s: np.arange(int(SR * s)) / SR
rng = np.random.default_rng(1)
# pop
a = t(0.18); f = 900 * np.exp(-a * 18) + 250
save("pop", 0.7 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-a * 22))
# whoosh
a = t(0.55); n = rng.standard_normal(len(a)); env = np.sin(np.pi * a / a[-1]) ** 2
k = np.ones(40) / 40; n = np.convolve(n, k, "same")
save("whoosh", 1.4 * n * env)
# ding
a = t(1.2); save("ding", 0.45 * (np.sin(2*np.pi*1320*a) + 0.5*np.sin(2*np.pi*2640*a)) * np.exp(-a * 4))
# paso (arena)
a = t(0.09); save("paso", 0.35 * np.convolve(rng.standard_normal(len(a)), np.ones(8)/8, "same") * np.exp(-a * 50))
# golpe (bastón)
a = t(0.25); save("golpe", 0.8 * np.sin(2*np.pi*110*a) * np.exp(-a*25) + 0.2*rng.standard_normal(len(a))*np.exp(-a*60))
# tic (medir)
a = t(0.05); save("tic", 0.4 * np.sin(2*np.pi*2000*a) * np.exp(-a*80))
# base musical: arpegio suave en La menor, 40 s
dur = 40; a = t(dur); x = np.zeros(len(a))
notas = [220, 261.63, 329.63, 392, 329.63, 261.63, 196, 246.94]
paso = 0.375
for i in range(int(dur / paso)):
    s = int(i * paso * SR); seg = a[: int(SR * 1.2)]
    fr = notas[i % len(notas)] * (2 if (i // 16) % 2 else 1)
    tono = (np.sin(2*np.pi*fr*seg) + 0.3*np.sin(2*np.pi*2*fr*seg)) * np.exp(-seg * 3)
    e = min(len(x), s + len(seg)); x[s:e] += 0.12 * tono[: e - s]
bajo = 0.08 * np.sin(2*np.pi*110*a) * (0.6 + 0.4*np.sin(2*np.pi*a/3))
x += bajo; x *= np.minimum(1, a / 1.5) * np.minimum(1, (dur - a) / 2)
save("musica", x)
