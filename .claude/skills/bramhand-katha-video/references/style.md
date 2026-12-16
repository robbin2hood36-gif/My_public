# Style bible · the approved look (v3)

The look mixes **design and craft from cut-out puppet art** with **animation and depth from kathputli cinema**. It is rendered as a **dark night, 3D layered diorama**.

## Craft (automatic: engine.js overrides lib.js `P()` and the `felt` filter)
- Every filled shape gets a **thin dark ink outline** (morphology dilate) plus a soft inner edge shade.
- Stitches become **punched light-holes**: a dotted inset outline, cream on dark fills and dark on light fills. This is the Tholu-leather signature.
- Joints are visible **pins** (gold rivet + dotted disc) at shoulder, elbow and knee: `pin()` in `lib.js`, already in `pFig`.
- Jewellery: `gem()`, `bead()`, `beads()`, `trim()` from `lib.js`.
- The whole frame gets `saturate(.84) contrast(1.06) brightness(.96)`, a vignette ×1.5, paper grain (0.3) and floating dust (`finish3`).

## Palette
- Sky: `#02040a → #0b1828 → #24404a` (night teal). For an asura mood, use a warm bottom `#38282a`.
- Sea: `#1a3440 → #0c1e26 → #03090c`, with cream flow lines. The moon reflection is a dashed column.
- Gold / mountain: `#a8783a #d6a650 #a06e2c #4e3212`, plus a glow `#ffae45`.
- Vasuki: body `#2b6e62`, plates `#e2d3a6`, ink `#07110e`, eyes `#ffbe2a`.
- Fire: `#d4461a #ff9a2a #fff0b0`, glow `#ff8a2a`.
- Asura skins (muted): `#4f3c7e #3c5a48 #34303e #5c3a5e #2c4c60`, maroon cloth, gold `#B08A3A`.
- Devta skins: `#E2C6A0 #CF8458 #8FB2BE #C6CED4 #E6E2E8`, ochre / rust / teal / lilac cloth.
- Poison / evil: `#10260f #3fae30 #8af05a`, plus an overlay `#2aff3a`.
- Divine: `#8fd3ff` glow, `#FFD36B` halo.
- Captions: cream `#f2e8d4`. Keyword colours are `GD` gold `#E8C35A`, `TQ` teal `#7fe0d0`, `RD` red `#ff6a5a` and `PZ` poison green.

## World props (the same family in every film)
- A hanging **moon disc on two strings** (theatre prop) that sways.
- Cut-paper clouds with light-holes.
- A far shore with palms and shikhara silhouettes behind haze and fog.
- Stone rocks / banks (`rocks`), braziers (`fire`), banners (`flag`: asura = maroon with horns, deva = saffron pennant with sun).
- Foreground reeds blurred for depth of field (`reeds`), embers (`emb`).

## Typography
- Title: Cinzel 800, gold, with a Devanagari line under it in cream (`titleCard`).
- Captions: Cinzel 700, 48px, bottom-center, CAPS Hinglish with one coloured keyword.
- End hook: "PART 2 · NAME" in gold under the big title.

## The user's corrections (follow them always)
1. A frontal felt wide-shot video (v1) was rejected. Use profile kathputli puppets, depth and camera moves.
2. "Thoda realistic, dark aur 3D animation": a night scene, real rotation and occlusion, parallax layers.
3. "Naag dekhiye kaise hai": Vasuki gets a scaled plate body (cream plates, teal diamonds, dark dots), a big scale-row hood and a crown.
4. "Vasuki ji ka face sahi kijiye": a regal cobra head that is broad at the top and tapers to the snout, with head shields, slanted amber eyes with slit pupils, heavy brow plates, nostrils and no smile line, plus a tall crown.
5. The character-sheet grain was softened earlier: keep textures subtle.


## Multi-headed naag (Sheshnag / Kaliya)
Use `nagaFan` (see engine.md): overlapping teardrop hoods fanned like a shell, a head at each tip with slanted amber slit eyes, a cream striped belly band, light-hole spots, no mani or mukut, and medium hood width. This is the user's approved reference look (Dec 2026). Do not draw round faces on stalks.

**Rule (user, Dec 2026):** Shiv ji ke gale ke Vasuki ka phan bhi wahi naya 5-phan naag fan hai (sheets: `vasukiBack`, film: `shivFig`/`naagFanHood`). Kundli gale mein pehle jaisi. Kisi naag par mani ya mukut nahi lagana. Reference: `sheets/mahadev-film.jpg`.
