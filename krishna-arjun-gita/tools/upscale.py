import torch,sys,time,subprocess,numpy as np
from torch import nn
import torch.nn.functional as F
class N(nn.Module): # SRVGGNetCompact (Real-ESRGAN, BSD-3)
    def __init__(s,nf=64,nc=16,up=4):
        super().__init__();b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc):b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b+=[nn.Conv2d(nf,3*up*up,3,1,1)];s.body=nn.ModuleList(b);s.up=nn.PixelShuffle(up)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.up(o)+F.interpolate(x,scale_factor=4,mode='nearest')
d=torch.load('up/av3.pth',map_location='cpu',weights_only=True);d=d.get('params',d)
n=N();n.load_state_dict(d);n.eval().to(memory_format=torch.channels_last)
src,dst=sys.argv[1:3];lim=int(sys.argv[3]) if len(sys.argv)>3 else 10**9
W,H=map(int,subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',src]).decode().strip().split(','))
r=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
w=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1108','-r','24','-i','-','-vf','crop=1920:1080:0:8','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p',dst],stdin=subprocess.PIPE)
t=time.time();i=0
with torch.inference_mode():
    while i<lim:
        b=r.stdout.read(W*H*3)
        if len(b)<W*H*3:break
        x=torch.from_numpy(np.frombuffer(b,np.uint8).copy()).view(1,H,W,3).permute(0,3,1,2).float().div(255).to(memory_format=torch.channels_last)
        with torch.autocast('cpu',dtype=torch.bfloat16):y=n(x)
        y=F.interpolate(y.float(),size=(1108,1920),mode='area').clamp(0,1)
        w.stdin.write((y[0].permute(1,2,0)*255).round().byte().numpy().tobytes());i+=1
w.stdin.close();w.wait();print(dst,i,round((time.time()-t)/i,2),'s/frame')
