# 20 s of drifting golden dust (black background, for screen blend) + light flash on the "UTHO" hit
import numpy as np,cv2,subprocess
W,H=960,540;rng=np.random.default_rng(7);n=95
x=rng.uniform(0,W,n);y=rng.uniform(0,H,n);z=rng.uniform(.3,1,n)**1.6;ph=rng.uniform(0,6.28,n)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-vf','scale=1920:1080:flags=bicubic','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv444p','dust.mp4'],stdin=subprocess.PIPE)
for f in range(480):
    t=f/24;w=2.4 if 12<=t<16 else 1.;a=np.zeros((H,W),np.float32)
    x=(x+(14+38*z)*w/24)%W;y=(y-(3+9*z)*w/24+np.sin(t*1.3+ph)*.22)%H
    for i in range(n):
        cv2.circle(a,(int(x[i]*16),int(y[i]*16)),int((.7+2.1*z[i])*16),float((.16+.34*z[i])*(.65+.35*np.sin(t*2+ph[i]))),-1,cv2.LINE_AA,4)
    a=cv2.GaussianBlur(a,(0,0),1.1)+.9*cv2.GaussianBlur(a,(0,0),5)
    fl=.55*np.exp(-(t-12.9)*7) if t>=12.9 else (0.55*max(0,(t-12.75)/.15) if t>12.75 else 0)
    a=a[...,None]*np.array([120,205,255],np.float32)+fl*np.array([120,200,255],np.float32)
    p.stdin.write(a.clip(0,255).astype(np.uint8).tobytes())
p.stdin.close();p.wait()
