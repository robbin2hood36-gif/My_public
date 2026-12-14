# Samudra Manthan · 30s · 16:9 (Part 1)

| # | Time | Shot | Camera (Maya 3D) | Animation | Sound |
|---|---|---|---|---|---|
| 1 | 0–5s | Wide: Kshirsagar, Mandarachal, Vasuki, Devta vs Asur | Push-in from 0.47x to 0.55x | Title "SAMUDRA MANTHAN", string bob | Shankh + drone + ocean |
| 2 | 5–11s | Wide pan: manthan starts | Left to right pan, parallax 0.12/0.35/1/1.35 | Rope slides back and forth, mountain rotates (3D features), everyone leans | Drum on every pull + rope whoosh |
| 3 | 11–15s | Close: Asura side + Vasuki's head | Push-in to 1.14x | Hood sway, poison breath puffs, glowing eyes | Hiss (phunkaar) |
| 4 | 15–19s | Close: Devta side + tail | Push-in to 1.14x | Mouth goes to "O" on effort, blink | Drums |
| 5 | 19–24s | Base: mountain sinks, Kurma rises | Low tilt, 0.86x to 1.02x | Sink and tilt, Kurma glow, Narayan appears in the sky | Rumble, then divine chimes |
| 6 | 24–30s | Pull out: whirlpool, Halahal | 0.9x to 0.5x, shake at 27s | Green poison smoke, "HALAHAL VISH!" pop, "PART 2" | Riser, impact, poison drone |

Render: `node render.js $PWD/samudra-manthan.html <outdir> 24 0 720`, then `python3 audio.py sm.wav`, then mux both into an MP4 with ffmpeg.
