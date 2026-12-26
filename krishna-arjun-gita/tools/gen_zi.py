import torch,sys,time
from diffusers import ZImagePipeline,ZImageTransformer2DModel,AutoencoderKL,FlowMatchEulerDiscreteScheduler
M='models/zi/';W,H=int(sys.argv[1]),int(sys.argv[2]);jobs=sys.argv[3:]
e=torch.load('emb/zi.pt')
tr=ZImageTransformer2DModel.from_single_file(M+'zit_bf16.safetensors',config=M+'transformer',torch_dtype=torch.bfloat16)
vae=AutoencoderKL.from_pretrained(M+'vae',torch_dtype=torch.float32)
sch=FlowMatchEulerDiscreteScheduler.from_pretrained(M+'scheduler')
pipe=ZImagePipeline(scheduler=sch,vae=vae,text_encoder=None,tokenizer=None,transformer=tr)
print('loaded',flush=True)
for j in jobs:
    k,seed=j.split(':');t=time.time()
    im=pipe(prompt_embeds=[e[k]],negative_prompt_embeds=[],width=W,height=H,num_inference_steps=9,guidance_scale=0.0,generator=torch.Generator().manual_seed(int(seed))).images[0]
    im.save(f'img/{k}_{seed}.png');print(j,round(time.time()-t),'s',flush=True)
