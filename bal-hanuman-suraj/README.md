# Bal Hanuman aur Suraj

9:16, 1080x1920, 24 fps, about 41 s. No music and no voice: sound effects only.

- Clips: drawn with Canva from one approved character design (`MAHe6CBc484`), so the face and clothes stay the same.
- `tools/conform.py`: picks every frame of the edit and sets the speed of each shot (writes `src/cuts.json`).
- `tools/cord*.py`: removes the wrong second janeu cord on the rear-angle shot.
- `tools/sound.py`: places the effects on the picture (`sfx.py` makes them, `detone.py` takes music-like tones out of clip audio).
- `src/`: Remotion project for flashes, sparkles, take-off shake and the final render.
- `bal-hanuman-suraj.mp4`: the finished film.
