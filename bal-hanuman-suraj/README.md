# Bal Hanuman aur Suraj

- `bal-hanuman-suraj-anime-60fps.mp4` (abhi render ho rahi hai, baad mein judegi): nayi film. 9:16, 1080x1920, 60 fps, kareeb 39 second. Koi music ya awaaz nahi, sirf sound effects.
- `RESEARCH.md`: movement, physics, camera, transition, design, sound aur tools ki research, links ke saath.
- `anime-60fps/`: nayi film ke scripts.
- `bal-hanuman-suraj.mp4`, `src/`, `tools/`: purani 41 second wali film (24 fps).

## Nayi film kaise bani

1. Key drawings aur shots Canva Pro mein, ek hi approved chehre (`MAHe6CBc484`) se.
2. `mt.py`: Hanuman ji ko har drawing se alag kiya (anime-segmentation).
3. `rife4.py`: sirf background ke beech ke frame banaye (RIFE), taaki baadal aur camera 60 fps par chalein.
4. `up.py`: ink line saaf ki (Real-ESRGAN anime).
5. `comp.py`, `lib60.py`, `time60.py`: Hanuman ji ki drawing 12 baar prati second badalti hai aur beech mein ruki rehti hai, jaise haath ki anime mein. Camera, jhatka, zoom, roshni aur film ka daana yahin lagta hai. Chhalaang ki jagah aur size har frame par physics se nikalti hai.
6. `film2.py`, `sfx.py`, `detone.py`: sound effects, `plan.json` ke samay par.
7. `render.py`: sab shots render karke jodta hai.

Scripts mein raaste us machine ke hain jahan film bani thi, isliye clips aur models ke bina seedhe nahi chalenge.
