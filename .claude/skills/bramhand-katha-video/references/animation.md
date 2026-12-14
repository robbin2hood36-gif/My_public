# Animation grammar · how a Bramhand Katha film moves

## 30-second structure (default)
| # | Time | Shot type | Camera | Purpose |
|---|---|---|---|---|
| 1 | 0–5 | **Establishing crane**: starts on the moon / sky and cranes down to reveal the diorama | `cs.y` −640 → 0, z 1 → 1.04 | Title card at 0.7–4.2 s |
| 2 | 5–9.6 | **Wide truck** across the action | `cs.x` −240 → 240, z 1.12 | Show both sides and the conflict |
| 3 | 9.6–12.8 | **Medium A**: side 1 large (s≈1.2) with the second figure behind (haze) | small push z 1 → 1.07 | Character and emotion |
| 4 | 12.8–15.8 | **Medium B**: the mirror of shot 3 | push | Counter side |
| 5 | 15.8–20.6 | **3D close** on the key object (spinning, breaking, rising) | push + shake on impact | The "3D" money shot |
| 6 | 20.6–25.2 | **Divine / turn**: an avatar appears (glow, rays, rising) | slow push / tilt | Twist |
| 7 | 25.2–30 | **Climax + hook**: wide event, then a hard cut on the impact to big faces + title + "PART 2" | zoom in, shake | Cliffhanger |

Adjust the count and timing to the story, but keep shots at 3–5 s, use a 0.35 s cross-dissolve (automatic), and use **hard cuts only on impacts**.

## Camera
- `cs={x,y,z}`. Depth layers come from `lay(p,cs,k)`: sky 0.1, clouds 0.22, far shore 0.4, sea 0.7, action 1.0, near water 1.3, reeds 1.8–1.9.
- Moves: crane (y), truck (x), push-in (z), with `ease()` over the shot. Shake = `Math.sin(t*47)*5` during impacts.
- Things that must line up (the rope and the hands, the neck and the hood) stay in the **same** layer.

## Character animation
- Side-profile kathputli (`pFig`) with pinned joints and 2-bone IK. Figures face right; use `mir:-1` to face left.
- **Tug / pull**: `solveRow(row,t,ropeY)`.
  - Lean = −13 − 9·pull, the hip shifts, and the fists stay locked on the rope line.
  - Use phase offsets of 0.08 per figure so the row ripples.
  - Then draw `drawRow`, then the rope (`vbody` through `catmull` of the hands), then `drawFists`.
- **Stand / talk**: `figure(...,{talk:true,gesture:'point'|'raise'|'bless'|'fold'})`. Breathing sway and blinks are automatic.
- **Reactions**: `faceClose(p,{...head,eye:'surprised',mouth:'O'},x,y,2.5,±1,t)`.
- The back figure in a medium shot uses filter `url(#haze)` (depth of field). The hero uses `url(#rim)` (fire rim light).
- Rows recede in depth: lead s≈.52, others .48–.5, slightly overlapping, with small Y jitter.

## 3D objects
- A mountain or pillar: `mountain3(p,m,spin)`, a rotating cone with features (trees, caves, rocks) sorted by depth, ridges and strata.
- Anything wrapped around it: `helix()`, then `drawHelix(back)`, then the mountain, then `drawHelix(front)`. That gives real occlusion.
- Spin follows the pull: `spin = ropeOff(t)/170`, texture offset `off = -ropeOff(t)*2`.
- Sinking: translate down 330 px and wobble-rotate ±2°, with bubbles and splash arcs.

## Timing and pacing
- Pull period 2.4 s, so a drum lands every 1.2 s (`pulls` cue).
- Captions: one per 2–3 s, fading in and out over 0.2 s. The title shows from 0.7 to 4.2 s. The impact title pops (scale 1.3 → 1) over 0.4 s.
- First and last 0.35–0.5 s fade from and to black (automatic).

## Sound (cues.json and audio_kit.py)
- Base: `drone` (dip at the climax), `ocean`, `shankh` and `gong` at the open, and `fire` under the fire shots.
- Action: `pulls`, `hiss`, `creak`, `rumble`. Divine: `chimes`. Climax: `riser` into `impact`, then `poison` (or another dark drone).
- Line every cue up to the shot times. There is no voiceover yet. If the user supplies a voiceover WAV, mix it in with ffmpeg (`amix`, with the music ducked about 8 dB).
