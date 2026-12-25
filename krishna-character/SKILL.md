---
name: krishna-character
description: "Animate the user's own Shri Krishna character (mor-pankh, pitambar, vaijayanti garland, flute on the Yamuna bank, or lotus kavach for battle; lean muscular manga-hero body, smooth anime-mythic painted look, manga panels) in vertical 1080x1920 shorts. Use when the user asks for a video, scene, pose, expression, thumbnail or picture with 'mera Krishna', 'Krishna character', 'kamal kavach wala', 'Yamuna wala Krishna', 'bansuri', 'manga page', 'Govardhan uthana', 'step by step uthana', 'ghutne par baithna', or says 'isi character se video'."
---
# Krishna character

Reply in Hinglish. The design is locked: look at `krishna-sheet-vraj.png` (main look) and `krishna-sheet.png` (battle look) first. Change shapes, colours or ornaments in `krishna.js` only when the user asks. This is an original design; never copy another creator's frames, names or watermark. Keep it respectful: no gore, no mocking faces.

## Look: smooth painted (the user's final choice)
Soft painted shading, clean outline, as in `krishna-sheet-vraj.png`. A pencil and paper version was tried and the user rejected it: do not use it. It is switched off (`CRAFT` in `core.js`, only on with `craft` in the page hash).

## Easy story kit: `kahani.js`
Use this first for a new story. The style is: few shots of 2 to 4 seconds, one slow zoom each, breathing, a head tilt, a change of expression, one clear prop, a chalk sign for a thought.
- `jagah(name,t,w,h,{z,blur,bolt,lift,...})` draws the place: `'toofan'` (stormy village with Govardhan), `'saaf'` (clear sky), `'yamuna'`.
- `patra(t,u,{shot,zoom:[a,b],pose,exp,x,y})` draws Krishna. `shot`: `door, poora, aadha, chehra`. `patraAt(t,x,y,z,{pose})` puts a small figure with its feet at a point.
- `sanket(name,t,from,to,x,y,size)` is the chalk sign: `prashna, varsha, parvat, deep`. Add a new one as a few strokes.
- `varsha` (rain), `bijli` / `vajra` (lightning), `gov`, `hut`, `gai`, `deepak`.
- Poses `POSE.soch` (thinking), `POSE.uthaye` (Govardhan on the little finger).
- `govFrame` in `kahani.js` is a short 16 s example (hash `#sochna`): copy it, change `CG` (shot starts) and one line per shot.
- `FILM=govardhan node render.js <dir> stills 1,4,8` to check, `./build.sh govardhan` for the film.

## Lifting something heavy, step by step: `uthana.js`
The user wants a lift to feel real, like the cartoons of their childhood: never let a heavy thing just float up. Always play the steps in this order (picture: `krishna-kadam.png`):
1. `khada` stands in front of it and looks up (2 s)
2. `jhuk` bends, hips go down first (about 1 s)
3. `veer` lands on one knee in the superhero pose: little finger on the ground, **the other hand on the raised knee**. That hand reaches the knee just before the finger touches the ground and stays there through the press; never leave it in the air (the user asked for this): thud, small camera shake, dust ring `dhool` (0.5 s, then hold 2 s)
4. `dabana` presses the ground with the little finger (kani ungli): close-up, glowing cracks `daraar`, pebbles rise (2.5 s)
5. face close-up: eyes closed, open, effort (`EXP.zor`, `EXP.zorse`) (2 s)
6. `zor`, `aadha`, `upar` the slow lift in separate efforts with a short pause after each; hill and body tremble, soil falls (`mitti`), the camera pulls back (7 s)
7. `dharan` arm straight, the thing rests on the little finger; people run under it (`gwala`, `gau`)
8. one moving shot: the camera swings a little and comes close; he lowers his eyes to the audience, smiles; closing words

**Final choice of the user:** the whole lift is seen from the front, body and head straight, no turning of head or body. While lifting he must not stare at the camera: use `nazar` in `drishya` (1 = eyes up to the hill, -1 = down to his hand, 0 = to the audience). It moves only the eyes. Never stretch, squash or bend the face to make him look up (`tilt`, `yaw` between 0 and 1): the user saw the face getting longer and shorter and rejected it. The locked face must keep the same shape in every frame. `nazar` becomes 0 only after the hill is up and the camera has come close. A version seen from behind exists in `film-peeth.js` (`#peeth`), the user did not choose it: use it only when asked.

How it works:
- `QADAM` holds the steps as points: hips `y`, forward bend `f`, knees `kR kL`, ankles `nR nL`, finger tip `T`, finger direction `da`. Ground is y = 2300. `mudra(q)` turns a step into a pose, solving both arms and legs, so planted feet and the pressing finger never slide.
- `qadam(t, [[0,'khada'],[1.35,'jhuk',.95],[2.15,'veer',.5]])` moves between steps: each row is `[time it is reached, step, seconds the move takes]`.
- `drishya(t, q, {cam:[x,y,zoom], hill, hx, crack, fall, exp, back, front})` draws the whole scene. `oonch(q)` gives the hill height that rests exactly on the finger: always use it, so the hill and finger never separate.
- **Good animation, always (the user asked for better movement):**
  - Weight: a small move the other way first (`uchhal(t, start, len)`), then the action, then a soft bounce when it lands. A heavy thing slips down a little between two efforts; it never rises evenly.
  - Overlap: `qadam` moves hips and legs first, then the chest, then head and free arm (`DER` holds the delays). A foot that changes place is lifted, never slid.
  - Follow-through: pass `lag: peeche(P, t)` to `drishya`, where `P` is the function time -> pose. Hair, cloth and garland then trail behind the body and settle.
  - Blows: `dhool` (dust ring) and `kan` (pebbles and drops) with a short camera shake; put the sound on the same moment.
  - Nothing is ever frozen: breathing and a light handheld camera are built into `drishya` (`still:1` turns the breathing off).
  - After changing a pose, look at every third frame of a fast move, not only at the main poses: single bad frames hide there.
- To lift something else (a chariot, a rock, Shiv dhanush), keep `QADAM` and replace `parvat()` with the new object, with its lowest point at the finger.
- For kneeling alone use only steps `khada, jhuk, veer`. For getting up again, play them backwards.
- `uthanaFilm` is the finished 30 s film. `node render.js <dir> final kadam` draws the step sheet.
- Back view: `krishna({fit:'vraj', back:true})`, drawn inside `g.scale(-1,1)` so the lifting hand stays his left hand in both views. In `drishya` use `peeth:1` and give `hx`, camera x and effects a minus sign.
- Going from back to front: hide the change behind something that passes close to the lens (`ped(u)`, u from -1 to 1) while the camera moves sideways before and after.
- Side face: `yaw:1`, only when the user asks for a side view.
- Moving camera: `drishya(..., {cam:[x,y,zoom], orb})`; `orb` swings the background, ground and people round him.
- Pressing sounds: `boom` + `hit` at the landing and at the press, `dhol` during the lift, `conch` when it is up.

## 2.5D anime depth: `gehrai.js`
The user wants the 2.5D anime look: flat painted layers in real depth, and a camera that moves past them. Use it in every new scene. The depth comes from the world and the camera; the face and body are never warped.
- **He, the hill, the ground, people and huts are one solid place: they share one camera (`cam(1, ...)`) and never slide, turn or grow against each other.** The user saw the hill moving behind him during a camera move and called it a mistake. Only the sky, the far country and things near the lens may move at another speed. The hill moves only when he lifts it: straight up (`hx` fixed), and then it rests still.
- `orb` in `drishya` moves the camera sideways (about -.6 to .6). Give every shot a slow move, e.g. `orb:lerp(-.5,.36,ss(u))`, together with a push-in or pull-back.
- When the hill is lifted and the camera is lower, `chhat` shows its underside in 8 rock slices.
- `fg:{z, L:[[kind,x,y,size,near,mirror]]}` puts blurred things close to the lens: `daal` (branch, top corners), `ghas` (grass) and `pathar` (rock) at the bottom. x, y = place on screen when the zoom is `z`; `near` 1 to 2 = how fast it flies past. Keep them in the corners, never over the face, mor pankh or hands (none at all in face close-ups).
- Soft focus on far layers comes by itself in close shots (`dof` in pixels to change it). `kohra` = mist bands, `kiran` = light shafts through the gap, `boond` = big drops near the lens.
- For a new place, sort it into sky, far country, the solid place with everyone in it, and near things. Only the first two and the last move at their own speed.

## Divine halo (prabhamandal): `aura.js`
When the great deed is done (the hill is up), a **small, light** golden halo appears behind his head: a soft glow with one thin ring, a little outside the hair (size `AURA_S` = 1.25, chosen by the user: 1 was too small). The user saw a big one with petals and rays and rejected it; do not make it bigger, solid or decorated. Pass `aura:0..1` to `drishya` (`aura:k(v,.7,2.1)`), or call `prabha(x, y, t, a)` before `krishna()`, with `sirKahan(q)` for the middle of the head. It stays behind hair, mor pankh and arm. Use it for divine moments only, after the deed. Pictures: `krishna-aura.png` (halo alone), `krishna-aura-dharan.png`.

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
- `node render.js <dir> parts` writes transparent PNGs: every part, the standing poses and the 8 lifting steps (`krishna-kadam-1-khada.png` ...).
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
