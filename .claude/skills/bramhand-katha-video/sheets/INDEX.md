# Character sheets (part of this skill)

All approved character / FX sheets of the channel. `<name>.jpg` is the full sheet. `<name>_p1.jpg`, `_p2.jpg`, ... are readable sections from top to bottom: Read these, because the full sheet is too tall to view in one go.
**Before drawing any god, creature or asura in a film, Read the matching sheet parts** and keep the same colours, attributes, crown, tilak, ornaments and vahan, redrawn in the film's profile kathputli / leather look.

Sources (editable, re-render to PNG): `brahmand-skill/<source>.html` (Playwright, 2400 px wide, wait for `window.DONE`). After any re-render, run `python3 brahmand-skill/sync_skill_sheets.py` to refresh the copies here.

## master-style
- Files: `master-style.jpg`, `master-style_p1.jpg`, `master-style_p2.jpg`, `master-style_p3.jpg`, `master-style_p4.jpg`, `master-style_p5.jpg`
- Source: `brahmand-skill/sheet.html`
- Covers: Master style recipe: face parts (eyes, lips, nose, tilak), clothes, jewellery, pins/joints, FX, the full craft recipe

## vishnu
- Files: `vishnu.jpg`, `vishnu_p1.jpg`, `vishnu_p2.jpg`, `vishnu_p3.jpg`, `vishnu_p4.jpg`
- Source: `brahmand-skill/sheet-vishnu.html`
- Covers: Shri Vishnu / Narayan, Garud ji, Sheshnag (Anant), Kshirsagar
- Reusable configs in the source: VH (head), VFIG (body) (frontal `head(g,0,0,s,cfg)` / `fig2`)
- Cards: SHRI VISHNU · CLOSE-UP · NARAYAN · 6 ROOP / BHAAV · AANKHEIN + BHAUNH · TILAK + TWACHA · CHATURBHUJ AYUDH · MUKUT + ABHUSHAN · VAHAN · GARUD JI · SHESHNAG · ANANT · VESHBHUSHA · 16:9 SCENE · KSHIRSAGAR

## mahadev
- Files: `mahadev.jpg`, `mahadev_p1.jpg`, `mahadev_p2.jpg`, `mahadev_p3.jpg`, `mahadev_p4.jpg`
- Source: `brahmand-skill/sheet-mahadev.html`
- Covers: Mahadev Shiv, Vasuki naag (on the neck), Nandi ji, Kailash
- Reusable configs in the source: SH (head), SFIG (body) (frontal `head(g,0,0,s,cfg)` / `fig2`)
- Cards: MAHADEV SHIV · CLOSE-UP · SHANKAR · 6 ROOP / BHAAV · AANKHEIN + TEESRI AANKH · TILAK + TWACHA · AYUDH + VASTU · JATA + ABHUSHAN · VAHAN · NANDI JI · VASUKI NAAG · VESHBHUSHA · 16:9 SCENE · KAILASH

## brahma
- Files: `brahma.jpg`, `brahma_p1.jpg`, `brahma_p2.jpg`, `brahma_p3.jpg`, `brahma_p4.jpg`
- Source: `brahmand-skill/sheet-brahma.html`
- Covers: Brahma Dev (Chaturmukh), Hans, Kamal aasan, Srishti
- Reusable configs in the source: BH (head), BFIG (body) (frontal `head(g,0,0,s,cfg)` / `fig2`)
- Cards: BRAHMA DEV · CLOSE-UP · CHATURMUKH · 6 ROOP / BHAAV · AANKHEIN + BHAUNH · TILAK + TWACHA · 4 HAATH KI VASTU · MUKUT + ABHUSHAN · VAHAN · HANS · KAMAL AASAN · BRAHMAND · VESHBHUSHA · 16:9 SCENE · SRISHTI KA KAMAL

## devi
- Files: `devi.jpg`, `devi_p1.jpg`, `devi_p2.jpg`, `devi_p3.jpg`, `devi_p4.jpg`
- Source: `brahmand-skill/sheet-devi.html`
- Covers: Devi Shakti: Durga, Lakshmi, Saraswati, Parvati, Kali, Ganga; Simha (sher), Ullu
- Reusable configs in the source: DURGA, LAKSHMI, SARASWATI, PARVATI, KALI, GANGA (heads), DFIG (body) (frontal `head(g,0,0,s,cfg)` / `fig2`)
- Cards: DEVI · SHAKTI · CLOSE-UP · MAA DURGA · 6 ROOP · EK RIG · AANKHEIN + BHAUNH · MUNH + TWACHA · ASTRA-SHASTRA · SHRINGAR · VAHAN · SIMHA (SHER) · VAHAN · ULLU (LAKSHMI) · VESHBHUSHA · 16:9 SCENE · RANBHOOMI

## asura-lok
- Files: `asura-lok.jpg`, `asura-lok_p1.jpg`, `asura-lok_p2.jpg`, `asura-lok_p3.jpg`, `asura-lok_p4.jpg`, `asura-lok_p5.jpg`
- Source: `brahmand-skill/sheet-asura.html`
- Covers: Asura Lok: Daitya Raja, Rakshas, Dashanan (10 heads), Mahish, Rakshasi, Mayavi; weapons, horns, auras
- Reusable configs in the source: DAITYA, RAKSHAS, DASHANAN, MAHISH, RAKSHASI, MAYAVI (heads), AFIG (body) (frontal `head(g,0,0,s,cfg)` / `fig2`)
- Cards: ASURA LOK · CLOSE-UP · DAITYA RAJA · 6 ASURA TYPES · ASURA AANKHEIN · ASURA MUNH · SING + MUKUT · ASURA HATHIYAR · DASHANAN · 10 SIR · ASURA AURA + PARCHHAI · VESHBHUSHA · 16:9 SCENE · ASURA NAGRI

## jiv-jantu-brahmand-kit
- Files: `jiv-jantu-brahmand-kit.jpg`, `jiv-jantu-brahmand-kit_p1.jpg`, `jiv-jantu-brahmand-kit_p2.jpg`, `jiv-jantu-brahmand-kit_p3.jpg`, `jiv-jantu-brahmand-kit_p4.jpg`, `jiv-jantu-brahmand-kit_p5.jpg`
- Source: `brahmand-skill/sheet-jiv-jantu.html`
- Covers: Brahmand Kit: Nandi formula, birds and animals (Garud, Hans, Mor, Ullu, Gaja/Airavat, Simha, Mushak, Vanar, Gau, Matsya, Kurma, Naag), planets and sky, places (Kailash, mandir, mahal, ashram), the universal recipe
- Reusable configs in the source: uses JIV.* and PROP.* from kit.js (frontal `head(g,0,0,s,cfg)` / `fig2`)
- Cards: BRAHMAND KIT · CLOSE-UP · NANDI (JEEV FORMULA) · 6 PAKSHI + JEEV · JAL + THAL JEEV · GRAH + AAKASH · PRAKRITI + STHAAN · UNIVERSAL RECIPE · AIRAVAT · INDRA KA GAJA · MOR · KARTIKEYA KA VAHAN · JEEV KE GEHNE · 16:9 SCENE · RISHI ASHRAM (SAB EK SAATH)
