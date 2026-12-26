import torch,sys,time
from PIL import Image
from diffusers import LTXConditionPipeline,LTXVideoTransformer3DModel,AutoencoderKLLTXVideo,FlowMatchEulerDiscreteScheduler
from diffusers.pipelines.ltx.pipeline_ltx_condition import LTXVideoCondition
from diffusers.utils import export_to_video
# job = shot:image:seed:endzoom:focusx:focusy:endstrength (end frame = same art, slightly zoomed -> characters stay on model)
F='models/ltx/ltxv-2b-0.9.8-distilled.safetensors'
W,H,N=map(int,sys.argv[1:4]);jobs=sys.argv[4:]   # shot:image:seed
e=torch.load('emb/ltx.pt')
tr=LTXVideoTransformer3DModel.from_single_file(F,torch_dtype=torch.bfloat16)
vae=AutoencoderKLLTXVideo.from_single_file(F,torch_dtype=torch.bfloat16)
print('timestep_conditioning',vae.config.timestep_conditioning)
vae.enable_tiling()
sch=FlowMatchEulerDiscreteScheduler.from_pretrained('models/ltx/scheduler',use_dynamic_shifting=False,shift=1.0,shift_terminal=None)
pipe=LTXConditionPipeline(scheduler=sch,vae=vae,text_encoder=None,tokenizer=None,transformer=tr)
for j in jobs:
    k,img,seed,Z,fx,fy,anc=j.split(':');Z,fx,fy=float(Z),float(fx),float(fy);t=time.time()
    # anchors "frame@strength,...": the same art re-imposed along one continuous camera push -> design cannot drift
    ims=[Image.open(x).convert('RGB') for x in img.split('|')];sw,sh=ims[0].size   # 'start.png|end.png'
    def at(f):
        src=ims[-1] if f>=N-1 else ims[0]
        z=1+(Z-1)*f/(N-1);w,h=sw/z,sh/z;x,y=(sw-w)*fx,(sh-h)*fy
        return src.resize((W,H),Image.LANCZOS,box=(x,y,x+w,y+h))
    conds=[LTXVideoCondition(image=at(0),frame_index=0)]+[LTXVideoCondition(image=at(int(x.split('@')[0])),frame_index=int(x.split('@')[0]),strength=float(x.split('@')[1])) for x in anc.split(',') if x]
    fr=pipe(conditions=conds,prompt_embeds=e[k][0],prompt_attention_mask=e[k][1],width=W,height=H,num_frames=N,frame_rate=24,timesteps=[1000,993,987,981,975,909,725,421],guidance_scale=1.0,image_cond_noise_scale=0.0,decode_timestep=0.05,decode_noise_scale=0.025,generator=torch.Generator().manual_seed(int(seed))).frames[0]
    export_to_video(fr,f'clip/{k}_L{seed}.mp4',fps=24,quality=9);print(j,round(time.time()-t),'s',flush=True)
