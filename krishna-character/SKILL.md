---
name: krishna-character
description: "Animate the user's own Shri Krishna character (mor-pankh, pitambar, vaijayanti garland, flute on the Yamuna bank, or lotus kavach for battle; lean muscular manga-hero body, hand-made pencil craft look on paper, manga panels) in vertical 1080x1920 shorts. Use when the user asks for a video, scene, pose, expression, thumbnail or picture with 'mera Krishna', 'Krishna character', 'kamal kavach wala', 'Yamuna wala Krishna', 'bansuri', 'manga page', or says 'isi character se video'."
---
# Krishna character

Reply in Hinglish. The design is locked: look at `krishna-sheet-vraj.png` (main look) and `krishna-sheet.png` (battle look) first. Change shapes, colours or ornaments in `krishna.js` only when the user asks. This is an original design; never copy another creator's frames, names or watermark. Keep it respectful: no gore, no mocking faces.

## Craft look (the user's chosen look)
Hand-made: pencil hatching in the shadows, rough pencil outline, paper tooth under the paint. It is on by default (`CRAFT` in `core.js`); add `smooth` to the page hash to switch it off. Body, face and colours stay the same in both. `HA` sets how strong the hatching is; keep it near .14 on the face, otherwise the chin looks bearded. Use `lit()` for every character drawing, it lays the paper on.

## Easy story kit: `kahani.js`
Use this first for a new story. The style is: few shots of 2 to 4 seconds, one slow zoom each, breathing, a head tilt, a change of expression, one clear prop, a chalk sign for a thought.
- `jagah(name,t,w,h,{z,blur,bolt,lift,...})` draws the place: `'toofan'` (stormy village with Govardhan), `'saaf'` (clear sky), `'yamuna'`.
- `patra(t,u,{shot,zoom:[a,b],pose,exp,x,y})` draws Krishna. `shot`: `door, poora, aadha, chehra`. `patraAt(t,x,y,z,{pose})` puts a small figure with its feet at a point.
- `sanket(name,t,from,to,x,y,size)` is the chalk sign: `prashna, varsha, parvat, deep`. Add a new one as a few strokes.
- `varsha` (rain), `bijli` / `vajra` (lightning), `gov`, `hut`, `gai`, `deepak`.
- Poses `POSE.soch` (thinking), `POSE.uthaye` (Govardhan on the little finger).
- `govFrame` is the finished 16 s example: copy it, change `CG` (shot starts) and one line per shot. Add its hash name at the bottom, a cues file, and a line in `build.sh`.
- `FILM=govardhan node render.js <dir> stills 1,4,8` to check, `./build.sh govardhan` for the film.

## Two outfits
- **Vraj (main):** pass `fit:'vraj'`. No armour; use it for every peaceful, devotional or childhood-land scene.
- **Yuddh:** leave `fit` out. Lotus kavach, bow, chakra.

## Locked face and body
- Jaw: `faceShape(0)`, defined corners, exactly midway between the first sharp version and the later wide one. The user chose this; do not remove, sharpen or widen it.
- Body: V-shaped torso, chest, six-pack, rib and side muscles in `torsoSkin()`; deltoid, biceps, triceps and forearm in `armPic()`.
- Hands: `hand(palm, fingers, marks)` paints one silhouette; fingers and thumb grow out of the palm with joints and nails. Thumb at -x = back of the hand, thumb at +x = palm view. Never stick separate finger tubes on. Look at a new hand close up.
- Flower garland (`vanmala`): ends at the middle of the belly, between the chest and the navel. The user chose this length (knee-length was too long, chest-length too short); keep it.
- Each arm is one continuous picture made for its current bend, so the elbow never shows a joint. Never go back to separate upper-arm and forearm sprites. Check the elbow close up after making a new pose.

## Files
- `krishna.js`: the rig. `core.js`: brushes. `view.js`: light, sky, battlefield, grade. `film.js`: the 24 s film (11 shots), the example to copy for a new video. `sheet.js`: character sheets. `vraj.js`: Vraj outfit, flowers, flute, flute pose. `yamuna.js`: river bank, `tat(t,w,h,z,cx,cy,o)` draws the place and returns a function for the tree in front. `film-vraj.js`: the 24 s Yamuna film, `manga` (ink and dots), `tint` (ink to colour), `page` (five-panel page), `label` (caption box). `looks.js`: face options and final pictures.
- Needs node with Playwright (Chromium) and ffmpeg.

## Drawing him
`krishna({t, exp, pose, turn, head, wind, blink, z, side})`, units: chin at 0,0, feet near y 2480, feather tips near y -700; the figure is about 7.5 heads tall. Keep these proportions and the angular jaw.
- `exp`: `EXP.shaant, muskaan, hansi, karuna, krodh, garjan, hairaan, dhyan`. Blend with `mixE(a, b, 0..1)`. Talking: animate `open` 0..0.6 on the current expression. `lx, ly` move the eyes, `glow` lights them.
- `side: 1` gives the side face looking right (use with the bow poses).
- `pose`: `POSE.khada, chakra, yuddh, abhay, nishana, dhanush`. Blend with `mixP(a, b, 0..1)`. New pose: `aR/aL` = [shoulder, elbow, wrist], `lR/lL` = [hip, knee] in radians, `hR/hL` = `relax, open, fist, grip` (palm side, holding a bow)`, index, play` (flute), plus `lean, hip, head`. R/L are the viewer's right and left.
- `POSE.bansuri` with `EXP.leen` (eyes closed) or `EXP.madhur` plays the flute. `EXP.manohar, mohan, khili` are the charming smiles. All three work best with `fit:'vraj'`.
- `turn` -1..1 is a small head turn, `wind` 0..2.5 moves hair and cloth. Breathing and blinking are automatic.
- Bow: blend `POSE.nishana` to `POSE.dhanush` with `side: 1`, then call `bowPose(pose, t, {glow, arrow, pull})` after the lit character; the hands set the draw. `teer(x, y, scale, t, glow)` is the arrow alone, for flight.
- `chakra(x, y, scale, t, alpha)`; `tip(pose.aR, 1)` gives the raised fingertip (measured for the battle look only).
- Always draw `krishnaShadow(pose)` first, then `lit(() => krishna({...}))`, and `grade(w, h)` last.

## Making a video
1. Copy the folder. In `film.js` set `DUR`, `CUT` (shot start times) and write one block per shot. Good sizes: full body zoom 0.56 at y 810, bust 1.7 at y -110, eyes 3.8 at y -130. `back(t, zoom, x, y, field, sky | skyV | skyD, speed)`, `drift` (smoke), `speed` (wind lines), `embers`, `petals`, `flash`, `shake` are ready in `film.js`.
2. `node render.js <dir> stills 0.5,2,4` and look at every shot; show the user before the full render.
3. `node render.js <dir> 30 <from> <to>` makes frames; run four ranges at once, then join with ffmpeg (`build.sh` shows how; its sound step needs the `brahmand-skill` folder in `BK`).
4. `node render.js <dir> sheet` and `node render.js <dir> parts` export the sheets and transparent PNGs. `final chehra,sharir,bansuri` and `page` export the big pictures and the manga page.
5. `FILM=yuddh` in front of a command uses `film.js`; without it `film-vraj.js` is used.
Ask the user before adding any voice. Say plainly that you cannot hear the sound.
