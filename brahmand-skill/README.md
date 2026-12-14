# Bramhand Katha – Character + FX Sheets

Design, craft and background follow the felt cut-out style. Animation and the 3D look follow the kathputli-cinema style.

| Sheet | File |
|---|---|
| Master style (v3) | `sheet.png` |
| Shri Vishnu + Garud + Sheshnag | `sheet-vishnu.png` |
| Mahadev + Vasuki + Nandi | `sheet-mahadev.png` |
| Brahma Dev + Hans + Kamal | `sheet-brahma.png` |
| Devi (Durga, Lakshmi, Saraswati, Parvati, Kali, Ganga) + Simha + Ullu | `sheet-devi.png` |
| Asura Lok (Daitya, Rakshas, Dashanan, Mahish, Rakshasi, Mayavi) | `sheet-asura.png` |
| Brahmand Kit (creatures, planets, places, universal recipe) | `sheet-jiv-jantu.png` |

## Code
- `lib.css`, `lib.js`: felt filters, the face library (eyes, mouths, tilak, hair, crowns) and `head()`.
- `kit.js`:
  - extra eyes and mouths (`EYEX`, `MOUTHX`)
  - held items (`ITEM`)
  - jointed `arm()` and `fig2()` puppet
  - creatures (`JIV`) and world props (`PROP`)
  - `buildSheet(cfg)`, which builds a sheet in the same 11-card format.

## New character in 3 steps
1. Copy any `sheet-*.html`.
2. Change the head config: skin, eyes, mouth, tilak, back/front/crown.
3. Change the items, vahan and scene, then render (Playwright, 2400px wide, wait for `window.DONE`).
