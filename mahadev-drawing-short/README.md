# Mahadev drawing short

Step-by-step drawing animation, 1080x1920, 50 s, 30 fps: naap, pencil dhaancha, pakki line, rang, chehra, drishya.
Everything is drawn from code (HTML canvas); no frames, art or audio come from the reference video.

- `character.js`: the Mahadev character (shapes, colours, drawing order and timing)
- `scene.js`: measuring step, tree, Kailash night, camera, step titles
- `core.js`: pen, brush and shading helpers
- `cues.json`, `sound.py`: soundtrack cues and the pencil scratch
- `build.sh`: renders the film. `BK` is the `brahmand-skill` folder (its `audio_kit.py` and CC0 recordings)
- `out/`: final MP4 and the character as transparent PNGs

Font: Yatra One (SIL OFL, see `yatra-one-LICENSE.txt`).
