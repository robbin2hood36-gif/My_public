---
name: bramhand-katha-video
description: Make a Bramhand Katha mythology video (Hindu kathayein, devta, asura, avatar, Shiv, Vishnu, Devi, Samudra Manthan type stories) in the channel's fixed house format, a dark-night 3D diorama with cut-leather kathputli puppets, parallax camera, Cinzel keyword captions and synth sound, rendered to MP4 from code. Use it whenever the user asks for a video, short, scene, episode or "part 2" of a katha, says "video banao / banaiye", "ek aur video", "isi format mein", names a story or character for a video, or asks for a new character / character sheet for the channel. The format is already approved: do not ask the user about style again.
---

# Bramhand Katha · video skill

The user (channel **Bramhand Katha**, @bramhandkatah) writes in Hindi/Hinglish. **Reply in Hinglish.**
The look, animation grammar and pipeline below are already **approved**. Do not ask about style again, and do not fall back to older looks. Just ask for the story, if none was given.

Everything lives in `brahmand-skill/` at the repo root:

| What | Where |
|---|---|
| Approved reference film (30s) | `brahmand-skill/video/out/samudra-manthan-v3-30s.mp4` |
| Its source (gold-standard example) | `brahmand-skill/video/samudra-manthan-v3.html` and `samudra-manthan-v3.cues.json` |
| Blank story to copy | `brahmand-skill/video/story-template.html` and `story-template.cues.json` |
| Engine (camera, world, Vasuki, mountain, figures, captions, film) | `brahmand-skill/video/engine.js` |
| Puppet rig + face library | `brahmand-skill/profile.js`, `brahmand-skill/lib.js`, `brahmand-skill/kit.js` |
| **Character sheets (inside this skill)** | `sheets/`: Vishnu, Mahadev, Brahma, Devi, Asura Lok, Jiv-Jantu / Brahmand Kit, master style. Start with `sheets/INDEX.md`. Sources are `brahmand-skill/sheet*.html` |
| One-command build | `brahmand-skill/video/build.sh` (frames, then sound, then MP4 and contact sheet) |

Read the reference files only as you need them:
- `references/style.md`: the look, craft, palette and the user's corrections. Read it before drawing anything new.
- `references/animation.md`: shot grammar, camera and the 30-second structure. Read it when planning shots.
- `references/engine.md`: the API of every helper with signatures. Read it while writing shot code.
- `references/characters.md`: the cast library, the sheets and how to add a new character.
- `sheets/INDEX.md`, then the `sheets/<name>_pN.jpg` parts: **Read the matching sheet before drawing any god, devi, asura or creature.** It is the approved design: colours, crown, tilak, ornaments, weapons and vahan.

## Workflow (no extra questions)

1. **Story to script.** Turn the story into a 30s (default; Shorts = 9:16 only if asked) plan.
   - Write 6–8 shots (see `references/animation.md`).
   - Write one caption per 2–3 s: 2–5 words of Hinglish in CAPS, with one `*KEYWORD` coloured.
   - Pick the sound cues.
   - End on a hook ("PART 2 · …") when the story continues.
   - Show the user the shot list in a small table, then **go straight on** (do not wait) unless they asked to approve first.
2. **Look at the characters.** For every character in the story, open `sheets/INDEX.md` and Read the matching sheet parts. Then build a profile version with the same identity (see `references/characters.md`). If a character has no sheet yet (e.g. Hanuman, Ravan), make a new sheet in the same format first, or at least a full-size face still, and add it to `sheets/`.
3. **Build the story file.**
   - Copy `story-template.html` to `brahmand-skill/video/<slug>.html`, and the cues file to `<slug>.cues.json`.
   - Reuse `samudra-manthan-v3.html` patterns: `wideScene`, rope rows, the helix, the hood, sinking, Kurma, poison.
   - Use `figure()` for standing or talking characters and `faceClose()` for reactions.
   - Add new world props as functions in the story file. Only if they are reusable, add them to `engine.js` too, and keep the v3 film rendering identical.
4. **QC stills before the full render.**
   - Run `node render.js $PWD/<slug>.html <scratch>/st stills 1,4,7,...` with one time per shot, plus each caption and the title.
   - Make a contact sheet with PIL and look at it.
   - Fix overlaps (title vs moon, hood vs frame edge, captions vs faces), off-frame heads, and reach or IK glitches.
   - Look at any new character face at full size. The user is strict about faces.
5. **Render** from `brahmand-skill/video`:
   ```bash
   ./build.sh <slug>.html <slug>.cues.json out/<slug>-30s.mp4 30
   ```
   - Run it with `TMPDIR=<session scratchpad>` so the frames stay out of the repo and /tmp. This takes about 4–5 min for 30 s with 4 workers. Run it in the background and wait with a Monitor. Do not sleep-poll.
   - It also writes `out/<slug>-30s_contact.jpg`. Look at it.
6. **Deliver.**
   - Commit the html, cues and mp4 (and any engine or sheet changes) and push to the working branch.
   - Send the mp4 with SendUserFile (`display: render`).
   - Reply in Hinglish: what is in the video, shot by shot, in short. Say honestly what is not there yet (e.g. "voiceover nahi hai").

## Hard rules
- Shiv ji ke gale mein Vasuki ka phan = wahi naya 5-phan naag fan (`nagaFan`, bina mani/mukut): sheets par `vasukiBack`, film mein `shivFig` (andar `naagFanHood`). Gale ki kundli (`vasukiFront` / neckFront) waisi hi rahegi. Sheshnag (`JIV.sheshnag`) aur Kaliya bhi isi fan se. Kisi naag par mani ya mukut nahi.
- **Original art only.** Never copy frames, characters, titles or layouts from other channels (Maya Effects, Almost Relevant, etc.). Take the craft and genre, not their assets. Do not reuse their video titles.
- Keep the approved look: dark night, leather craft, and the 3D depth layers. The v1 look (frontal felt figures, flat wide shots) was **rejected**: do not go back to it.
- Vasuki / naag faces use `vHood()`: a regal cobra head with slit amber eyes, a heavy brow and a crown. No cartoon grin and no "face" pattern on the hood.
- The `BRAMHAND KATHA` watermark stays bottom-right (handled by `film()`).
- 1920×1080, 24 fps, `window.renderFrame(t)` must be deterministic: use `rnd(i)`, never `Math.random`.
- The rendered mp4 goes in `brahmand-skill/video/out/`. Scratch frames go in the session scratchpad, never in the repo.
- Never download YouTube videos (it is blocked and not allowed). Work from the reference video already in the repo.
