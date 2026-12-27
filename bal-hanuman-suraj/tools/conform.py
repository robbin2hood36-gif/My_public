import numpy as np, json, sys, os
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
def seg(src,a,b,sp):  # sp: number or (start,end) ramp
    out=[]; x=float(a); n=0
    while x<b-1e-6:
        s=sp if not isinstance(sp,tuple) else sp[0]+(sp[1]-sp[0])*min(1,(x-a)/(b-a)*1.6)
        out.append((src,x,s)); x+=s
    return out
S=[('hook',seg('n1',0,137,1)),('leap',seg('n1',137,189,1)),('launch',seg('n1',189,242,(1.8,4.6))),
   ('burst',seg('n4',2,97,1.35)),('front',seg('n4',99,187,1.5)),('rear',seg('n6c',10,61,1.5)+seg('n6c',63,108,1.4)),
   ('part',seg('n7',1,106,1.3)),('soar',seg('n2',107,189,1.55)),('arrive',seg('n2',191,336,1)),
   ('bite',seg('n3',0,112,1)),('hold',seg('n3',138,237,1)),('final',seg('n3',239,334,1))]
F=[f for _,s in S for f in s]; pos={}; k=0
for n,s in S: pos[n]=[k,k+len(s)]; k+=len(s)
pos['total']=k; json.dump(pos,open('rem/src/cuts.json','w')); print(pos,k/24)
def L(src,i): return np.asarray(Image.open(f'fr/{src}/{i:04d}.jpg').convert('RGB'),float)
def go(a):
    i,(src,x,s)=a; M=len(os.listdir(f'fr/{src}'))-1
    if True: im=L(src,min(M,round(x)))
    else:  # shutter blur over the frames that are skipped
        ks=sorted({min(M,int(round(x+u*s*.55))) for u in (0,.5,1)}); w=[1,.55,.35][:len(ks)]
        im=sum(L(src,q)*z for q,z in zip(ks,w))/sum(w)
    Image.fromarray(im.clip(0,255).astype('uint8')).resize((1097,1920),Image.LANCZOS).crop((8,0,1088,1920)).save(f'fr/out/{i:04d}.jpg',quality=95,subsampling=0)
if __name__=='__main__':
    only=len(sys.argv)>1
    with ProcessPoolExecutor(4) as e: list(e.map(go,[z for z in enumerate(F) if not only or z[1][2]>1.01],chunksize=16))
    os.system('ffmpeg -v error -y -framerate 24 -i fr/out/%04d.jpg -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p -g 12 rem/public/cut.mp4')
