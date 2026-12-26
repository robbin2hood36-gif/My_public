# Krishna aur Arjun: Gita ka gyaan (20 second, 16:9, bina voiceover)

5 shots x 4 second. Har shot ke liye pehle photo banaiye, phir usi photo ko "start frame" dekar video.
Kisi bhi image-to-video tool mein chalega (Google Flow, Kling, Seedance).

## Step 1: character photo (sabse pehle, ek baar)

Yeh photo har shot mein reference image ki tarah dijiye, tabhi chehra aur kapde har shot mein ek jaise rahenge.

**STYLE** (har prompt ke ant mein jodiye):
> Premium stylized 2D animated feature film look, hand-painted backgrounds, clean expressive line art, soft cel shading, warm cinematic rim light, volumetric dust, rich saffron, gold and deep blue palette, 16:9. Original character designs. No text, no watermark, no puppets, no stitching.

**Character sheet:**
> Two characters standing side by side, full body, plain background. LEFT: Lord Krishna, serene young man, luminous blue skin, large kind lotus eyes, gentle smile, golden mukut with one peacock feather, long black wavy hair, yellow silk pitambar dhoti, flower garland, gold ornaments, two arms, dignified and divine. RIGHT: Arjuna, athletic young warrior prince, warm brown skin, short dark hair with a golden crown band, white and crimson dhoti, bronze chest armour, quiver on his back, large ornate golden bow Gandiva in hand.

## Step 2: shots

| # | Time | Photo prompt (start frame) | Motion prompt (video) | Caption |
|---|---|---|---|---|
| 1 | 0-4 s | Close-up of Arjuna on his golden chariot at dawn, head lowered, eyes wet with sorrow, huge blurred army behind him | Slow push-in on his face. He closes his eyes and lowers his head. Hair and cloth move in the wind, dust drifts. No speech | MAN HAAR JAAYE? |
| 2 | 4-8 s | Wide view of Kurukshetra at sunrise, one golden chariot with four white horses between two vast armies, saffron banners. Arjuna sits on the chariot, bow laid beside him, Krishna stands at the front holding the reins | Slow crane down towards the chariot. Banners wave, horses toss their heads, sun rays move through the dust. The armies stay still | KURUKSHETRA |
| 3 | 8-12 s | Medium shot on the chariot. Krishna, smiling gently, turns to the seated Arjuna with one hand raised in teaching gesture. Arjuna looks up at him with folded hands. Soft golden glow around Krishna | Krishna slowly raises his hand and nods with a calm smile. Arjuna lifts his face, hope returning. Glow grows softly. Mouths closed, no speech | KARM PAR ADHIKAR, PHAL PAR NAHI |
| 4 | 12-16 s | Low angle. Arjuna rising to his feet on the chariot, lifting the golden bow, determined eyes. Krishna behind him, smiling | Arjuna stands up in one strong movement and raises the bow. Wind bursts through his cloth, light flares on the bow. Slight upward camera move | UTHO, PARTH! |
| 5 | 16-20 s | Chariot from behind riding towards a huge rising sun, Krishna holding the reins, Arjuna standing tall with the bow, golden dust | The horses run forward, the chariot moves towards the sun, dust trails glow, camera follows then slowly rises. Leave clean sky for text | PRAYAAS AAPKE HAATH MEIN HAI |

**Negative prompt** (jahan box ho): extra arms, extra fingers, deformed hands, distorted face, text, subtitles, logo, watermark, modern objects, blood, wounds, talking.

## Yeh video kaise bani (bina subscription)

`krishna-arjun-gita-20s.mp4` free open-source models se bani, bina GPU ke:

1. Scene images: Z-Image-Turbo (Apache-2.0). Prompts `tools/prompts_zi.py`, images `scenes/`.
2. Animation: LTX-Video 2B 0.9.8 distilled (apna open-weights license). Prompts `tools/prompts_ltx.py`. Start aur end frame dono wahi photo rakhne se character aur rath badalte nahi.
3. Full HD: Real-ESRGAN animevideov3. Shot 2 aur 5 mein rath aur Krishna ji ki asli drawing har frame par lock ki gayi (`tools/track.py`, `tools/lock.py`), taaki dono mein ek hi rath rahe. Captions, dhool aur jodna: `tools/cap.js`, `tools/dust.py`, `tools/edit.sh`.

Kuch images mein haath, rath aur pahiya baad mein haath se theek kiye gaye, isliye sirf prompts chalane se bilkul yahi image nahi aayegi. `soundtrack.wav` CC0 recordings se bana hai (`cues.json`). Koi voiceover nahi hai.

Source: Bhagavad Gita 1.47 (dhanush rakhna), 2.10 (Krishna ka muskurana), 2.47 (karm aur phal), 2.37 (utho).
