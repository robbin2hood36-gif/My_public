# picks jobs out of jobs.json in order, skips finished ones, re-reads the list each time
import sys,time,json,os
from PIL import Image
sys.path.insert(0,'/home/user/synvia-corp/open-higgsfield')
import localgen as L
from stable_diffusion_cpp import StableDiffusion
S='/tmp/claude-0/s/267659148811/scratchpad/'; s="local/z-image-turbo"; files={f['role']:str(L._path(s,f)) for f in L.MODELS[s]['files']}
e=StableDiffusion(**files,diffusion_flash_attn=True,n_threads=4,verbose=False)
while True:
    J=[j for j in json.load(open(S+'jobs.json')) if not os.path.exists(S+f"gen/{j['out']}.png")]
    if not J: print('ALL DONE',flush=True); break
    j=J[0]; t=time.time(); W,H=j.get('size',[576,1024])
    im=e.generate_image(prompt=j['p'],init_image=Image.open(S+f"key/{j['src']}.jpg").convert('RGB').resize((W,H),Image.LANCZOS),strength=j.get('st',.4),width=W,height=H,sample_steps=j.get('n',10),cfg_scale=1.0,seed=j.get('seed',7),vae_tiling=False)[0]
    im.save(S+f"gen/{j['out']}.png"); print('done',j['out'],round(time.time()-t),'s',flush=True)
