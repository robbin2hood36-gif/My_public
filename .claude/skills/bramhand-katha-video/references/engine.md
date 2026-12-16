# Engine API (brahmand-skill/video/engine.js + profile.js + lib.js + kit.js)

Load order in every story file: `../lib.js`, `../kit.js`, `../profile.js`, `engine.js`. Then the story script calls `film({...})`.
Globals: `VW=1920`, `VH=1080`, `stage` (svg), `DEFS`, `ease`, `lerp`, `seg(t,a,b)`, `rnd(i)` (deterministic), `AMP` (pull amplitude, reset to 1 each frame), `PER=2.4`, `pull(t,ph)`, `ropeOff(t)`.
**Name clash warning:** `C`, `D`, `E`, `R`, `P`, `S`, `G`, `H` are library globals (shapes, colours). Never name local variables with them. Use `M`, `L0`, `mg` and similar.

## Film
- `film({shots, captions, duration=30, xf=.35, watermark})`: sets up `window.renderFrame`, `READY` and `DURATION`, with the dissolve, captions, watermark and fades.
- A shot is `{a, b, draw(p, t, lt)}`. `lt` can be negative during the incoming dissolve: clamp with `Math.max(0, lt)` when needed.
- `captions` entries are `[a, b, ['TEXT ', '*KEYWORD', ' MORE'], colour]`, where colour is one of `GD TQ RD PZ` or a hex.
- `titleCard(p, x, y, 'ENGLISH', 'हिंदी', opacity, size=84)`.
- `txt(p, x, y, string, attrs)`.

## Camera and layers
- `lay(p, cs, k, attrs)` returns a group transformed for depth k (parallax and zoom). `cs = {x, y, z}`.

## World
| fn | use |
|---|---|
| `nightSky(p, top, mid, bot)` | gradient sky (draw in a k=.1 layer) |
| `stars(p, t, n, y0, y1)` | twinkling light-holes |
| `moonProp(p, x, y, s, t, poison=0)` | hanging moon disc on strings (poison 0–1 tints it green) |
| `cloud3(p, x, y, s, col)` | cut-paper cloud |
| `farShore(p, y, col)` | hills, palms and shikharas in haze |
| `fog(p, y, op, t)` | drifting fog band |
| `sea3(p, y, t, {moonX, c1, c2})` | dark sea, flow lines, moon reflection |
| `churn(p, cx, y, R, spin, t, s)` | foam rings + spray around a rotating base |
| `rocks(p, [[x, y, rx, ry, seed], ...], col)` | lumpy stone boulders with light-holes |
| `fire(p, x, y, s, t, seed)` | brazier with flicker, glow and sparks |
| `flag(p, x, y, h, t, col, 'asura'|'deva', pennant?)` | waving banner |
| `reeds(p, x0, x1, t, n)` | blurred foreground reeds (depth of field) |
| `emb(p, t, n, col)` | rising embers / particles |
| `plume(p, cx, base, amount, t)` | rising poison / smoke column |
| `finish3(p, t, [gradeColour, opacity])` | dust, grade, vignette, paper grain: **call last in every shot** |
| `rays(p, cx, n, W, H, op)` (kit) | god rays |

## Vasuki / naag
- `vbody(p, pathD, width, offset, dim?, mode?)` draws the scaled snake body along any path. `offset` slides the pattern (animate it). `dim` gives the back side. `mode` is `'base'` or `'pat'`.
- `vHood(p, x, y, s, t, {rot, hiss: 0..1, filt})` is the crowned cobra hood and regal head. Its bottom (neck joint) is at local y +152·s. Including the crown, the hood is about 450·s tall.
- `catmull([[x, y], ...])` gives a smooth path through points (rope through fists). `closedCat` is the closed version.

## 3D mountain / pillar
- `m = {cx, base, top, hw, tilt=.16}`, `Rr = mRr(m)` (radius at y).
- `mountain3(p, m, spin, {fs: featureScale, glow, sil})` draws the rotating cone. `sil: true` gives a silhouette.
- `HX = helix(cx, Rr, yTop, yBot, turns=2.5, w, tilt)`. Then `drawHelix(p, HX, false, w, off)`, then `mountain3`, then `drawHelix(p, HX, true, w, off)`.
- `HX.start` is the top-left exit and `HX.end` the bottom-right exit. `sparks(p, HX, t, n, size)`.

## Characters (profile kathputli, from profile.js)
- `pFig(g, F, pose)` is the low-level rig. `F` = `{skin, cloth, border, dot, wide, belly, top, sash, belt, beadC, head}`.
- `pose = {hip: [x, y], lean, feet: [[fx, fy], [bx, by]], hands: [[..], [..]], headTilt}`. It returns `{hands, fist(g)}`.
- `pHead(g, head)` options:
  - `skin`
  - `hair`: `long|wild|short|none`, with `hairC`
  - `snout`
  - `eye`: `open|closed|angry|surprised|glow|divine`
  - `brow`: `calm|angry|up|thick`
  - `mouth`: `closed|open|O|grit|smile`
  - `stache`, `beard`, `tusk`, `tilak`: `v|s|a|r`, `third`, `nath`
  - `crown`: `kireet|asura|jata`, with `crownO: {c, gem, dot, halo, horns}`
- `solveRow(row, t, ropeY(x), blinkSeed)`: each row item is `{F, X, Y, s, mir, side: 'A'|'D', ph, op}`. Then `drawRow(p, rows, filter)`, the rope, then `drawFists(p, rows)`.
- `figure(p, F, X, Y, s, mir, t, {seed, talk, gesture, lean, tilt, eye, mouth, filt, op})` is a standing or talking character.
- `faceClose(p, head, X, Y, s, mir, t, {rot})` is a big reaction face.
- The cast is `AS.daitya`, `AS.rakshas`, `AS.mahish`, `AS.kaal`, `AS.maya`, `DV.indra`, `DV.agni`, `DV.varun`, `DV.vayu`, `DV.chandra` (see `characters.md`).

## Frontal (divine vision) heads, from lib.js and kit.js
- `head(g, 0, 0, scale, cfg)` takes a cfg from a sheet, e.g. `VISHNU` in the v3 story or `VH` in `sheet-vishnu.html`.
- Use it in the sky with a glow circle for "darshan" moments.
- Creatures: `JIV.kurma|matsya|garuda|hans|nandi|simha|...(g)`. Props: `PROP.surya|chandra|kailash|kalpvriksha|mandir|...`. Held items: `ITEM.shankh|chakra|trishul|...`.

## Render tools (brahmand-skill/video)
- `node render.js <abs html> <outdir> stills 1,4.5,9` writes PNG stills for QC.
- `node render.js <abs html> <outdir> 24 <from> <to>` writes frames `f_00000.jpg`.
- `./build.sh <story.html> <cues.json> <out.mp4> [dur] [fps] [workers]` does everything in one go and writes the MP4 plus `_contact.jpg`.
- `python3 audio_kit.py <cues.json> <out.wav>` makes the soundtrack only (cue types are in the docstring).

## Multi-headed naag fan: `nagaFan` (kit.js)
- `nagaFan(g, {n=5, L=250, spread=58, w=46, t, col, col2, belly, tongue})` draws Sheshnag, Kaliya, Shiv ji ka Vasuki (5 phan), or any multi-phan naag.
  - It is a fan of overlapping teardrop hoods from one neck, like a scallop shell or palm leaf. Every lobe is neck + hood + head.
  - Each lobe has a cream belly band with stripes, light-hole scale spots in two columns, the head at the tip (slanted amber eyes with slit pupils, brows, nostrils) and a tongue flick on the centre head. There is no mani and no crown.
  - Lobes sway with `t` and the hood breathes.
- The origin is the fan base and it points up. Use `grp(p, 'translate(x y) rotate(r) scale(s)')`. Draw the neck first, e.g. `vbody(g, 'M0 260 Q-40 150 0 0', 46, t*40)`, then `nagaFan(g, {...})`.
- `JIV.sheshnag(g, {heads: 5|7, t, col})` (3 coils + body + `nagaFan`) uses it too. The old version with round heads on stalks is replaced.
- Approved look: lobes overlap, outer lobes are a little shorter, heads are part of the lobe tips (never separate round faces), no smiles, no mani or mukut on the naag, and medium lobe width (`w` 42–48, neither fat nor thin).
- **Shiv ji ka Vasuki (user rule, Dec 2026)** uses the same fan: `vasukiBack` (kit.js, sheets) puts a 5-phan `nagaFan` (scale .36) on the body behind the head, and `shivFig` (engine.js, films) calls `naagFanHood(g,x,y,s,t)`, a 5-phan `nagaFan` with its own sway. The neck coil in front (`vasukiFront`, neckFront) is unchanged. The old single-head `cobra()` / `naagHood()` are kept only for backward use. Do not use them for Shiv.
