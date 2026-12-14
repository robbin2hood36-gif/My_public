# Characters · sheets and cast

## Character sheets (approved design references)
The copies inside this skill are in `../sheets/`: full JPG plus readable parts `_p1…`. `../sheets/INDEX.md` lists every card and config. The originals (PNG + editable HTML) are in `brahmand-skill/`.
| Sheet | File | Contents |
|---|---|---|
| Master style | `brahmand-skill/sheet.png` | face parts, eyes, lips, clothes, jewellery, FX, the full style recipe |
| Shri Vishnu | `sheet-vishnu.png` | Vishnu (4 arms, shankh-chakra-gada-padma), Garud, Sheshnag |
| Mahadev | `sheet-mahadev.png` | Shiv (jata, third eye, tiger skin), Vasuki on the neck, Nandi |
| Brahma Dev | `sheet-brahma.png` | Brahma, Hans, Kamal |
| Devi | `sheet-devi.png` | Durga, Lakshmi, Saraswati, Parvati, Kali, Ganga, Simha, Ullu |
| Asura Lok | `sheet-asura.png` | Daitya, Rakshas, Dashanan, Mahish, Rakshasi, Mayavi |
| Brahmand Kit | `sheet-jiv-jantu.png` | creatures (Nandi, Garud, Hans, Simha, Mor, Gaja, Mushak, Vanar, Gau, Matsya, Kurma, Naag), planets, places, the universal recipe |

The sheets are **frontal**. Their head configs (e.g. `VH`, `SH`, `DAITYA`, `MAHISH`) work directly with `head(g, 0, 0, s, cfg)` for darshan / sky visions.
For **action** in films, use the **profile** cast below (`pHead` / `pFig`), keeping each god's colours and attributes from the sheet.

## Profile cast in engine.js
- Asuras (`AS`):
  - `daitya`: violet, glowing eyes, tusks, beard
  - `rakshas`: green
  - `mahish`: buffalo snout
  - `kaal`: plum
  - `maya`: slate blue
- Devtas (`DV`):
  - `indra`: ivory skin, gold dhoti, moustache
  - `agni`: rust
  - `varun`: blue-grey
  - `vayu`: silver
  - `chandra`: white
- `VISHNU` frontal head config is in `samudra-manthan-v3.html`.

## Adding a new profile character (e.g. Shiv, Ravan, Hanuman)
1. Take colours and attributes from the matching sheet: skin, hair / jata, crown, tilak, ornaments, cloth.
2. Write a config:
   ```js
   const SHIV={skin:'#7fa6c8',cloth:'#8a6a3a' /*tiger*/,border:'#c8a04a',sash:false,beadC:['#5a3a1a'],
     head:{skin:'#7fa6c8',hair:'long',hairC:'#2a1a10',eye:'open',brow:'calm',mouth:'closed',tilak:'s',third:true,crown:'jata'}};
   ```
3. Render a still with `figure()` and a `faceClose()`, and check the face at full size before using it in a film.
4. If it will be reused, add it to `AS` / `DV` in `engine.js`, or to a new `CAST` object there, and list it here.

## New sheet for a new character family
Copy the closest `sheet-*.html`, edit the configs, and render it with Playwright at 2400 px wide (wait for `window.DONE`). Add a row to the table above and to `brahmand-skill/README.md`.
