# reference-picture queue: image 1 = our 3D frame (pose, body, costume, place), image 2.. = the fixed face
import sys,time,json,os
from PIL import Image
from stable_diffusion_cpp import StableDiffusion
S='/tmp/claude-0/s/267659148811/scratchpad/'; M=S+'models/klein/'
K="Keep image 1 exactly: the same pose, camera angle, framing, body proportions, hands, crown, necklace, jewellery, costume, lettering and background. "
Q=" Same golden brown fur colour and cream chest as image 1. Cinematic 3D animated feature film still, soft light, fine detail. No kohl, natural fine eyelashes only."
H="Only refine the face of the vanara hero so that it is the exact same face as in image 2: identical face shape, amber brown eyes, nose, muzzle, mouth, cheeks, ears, cheek fur, cream chin beard and tilak."
V="Only refine the face, hair and beard of the old sage so that he is the exact same man as in image %d: identical face shape, eyes, nose, wrinkles, white eyebrows, moustache, long white beard, white topknot and yellow tilak with red dot."
N="Keep image 1 exactly: the same composition, camera angle, objects, lettering, colours and shapes. Render it as a cinematic 3D animated feature film still with realistic materials, soft light and fine detail. "
J=[('smile',K+H+" Gentle warm closed smile."+Q,['refH']),('hookFace',K+H+" Calm noble expression."+Q,['refH']),
('devote',K+H+" The head stays in the same side profile as image 1, looking up with devotion."+Q,['refH']),
('grief',K+V%2+" Sorrowful wet eyes."+" Cinematic 3D animated feature film still, soft light, fine detail.",['refV']),
('sage',K+V%2+" Cinematic 3D animated feature film still, soft light, fine detail.",['refV']),
('book',K+V%2+" He looks down at the book. Cinematic 3D animated feature film still, soft light, fine detail.",['refV']),
('honour',K+H+" "+V%3+Q,['refH','refV']),
('finger',N+"A strong hand with short golden brown fur, one pointing finger writing glowing gold light, natural fingers and nail.",[]),
('steps',N+"A sage in a saffron dhoti walks barefoot in the snow with a wooden staff.",[]),
('write',N+"A vanara hero with long dark hair and gold crown seen from behind, short golden brown fur, writing on a stone wall.",[]),
('reveal',N+"A vanara hero with gold crown seen from behind before a huge carved stone tablet with glowing golden lettering.",[]),
('title',N+"Huge carved stone tablet in the snow before giant snowy mountains, a small vanara hero writing at its base.",[]),
('sink',N+"A huge carved stone tablet with glowing golden lettering sinking in clear deep teal water, sun rays, bubbles.",[])]
e=StableDiffusion(diffusion_model_path=M+'klein-Q8.gguf',llm_path=M+'qwen3-4b-Q4.gguf',vae_path=M+'flux2-vae.safetensors',diffusion_flash_attn=True,n_threads=4,verbose=False)
for n,p,r in J:
    o=S+f'kl/{n}.png'
    if os.path.exists(o): continue
    t=time.time(); R=[Image.open(S+f'key/{n}.jpg').convert('RGB').resize((432,768),Image.LANCZOS)]
    for f in r: im=Image.open(S+f'kl/{f}.png').convert('RGB'); R.append(im.resize((im.width//16*16,im.height//16*16),Image.LANCZOS))
    e.generate_image(prompt=p,ref_images=R,auto_resize_ref_image=False,increase_ref_index=True,width=432,height=768,sample_steps=4,cfg_scale=1.0,seed=7)[0].save(o); print('done',n,round(time.time()-t),'s',flush=True)
print('ALL DONE',flush=True)
