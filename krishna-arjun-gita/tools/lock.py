import cv2,numpy as np,json,subprocess,sys
S=4;big=cv2.imread('img/s5b_4x.png')
# --- foreground cut-out at 2x
b2=cv2.resize(big,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);X0,Y0,X1,Y1=330,180,690,560
c=b2[Y0*2:Y1*2,X0*2:X1*2];H,W=c.shape[:2]
def poly(*q):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[((np.float32(q)-[X0,Y0])*2).astype(np.int32)],1,cv2.LINE_8);return m
def ell(cx,cy,rx,ry):
    m=np.zeros((H,W),np.uint8);cv2.ellipse(m,(int((cx-X0)*2),int((cy-Y0)*2)),(int(rx*2),int(ry*2)),-3,0,360,1,-1);return m
import os
if not os.path.exists('fg2.npy'):
    row=np.concatenate([c[:,:16]],1).astype(np.float32)
    lab=cv2.cvtColor(c,cv2.COLOR_BGR2HSV).astype(int);h,s,v=lab[...,0],lab[...,1],lab[...,2]
    # sky/sand: bright, hue 5..26, mid saturation; everything else is drawing
    bg=(v>222)&(h>=4)&(h<=27)&(s>70)&(s<150)
    gc=np.where(bg,cv2.GC_PR_BGD,cv2.GC_PR_FGD).astype(np.uint8);gc[:4]=0;gc[:,:4]=0
    cv2.grabCut(c,gc,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    k=np.isin(gc,(1,3)).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(1-k,connectivity=4);    # fill tiny holes
    for i in range(1,n):
        if st[i,4]<160:k[l==i]=1
    np.save('fg2.npy',k)
fg=np.load('fg2.npy')
panel=poly((354,322),(400,322),(412,300),(436,300),(446,308),(456,300),(446,262),(446,186),(530,186),(535,290),(575,245),(618,250),(618,300),(640,215),(674,225),(672,322),(658,330),(655,342),(651,354),(632,358),(617,366),(628,372),(632,384),(631,406),(612,412),(598,436),(515,470),(512,492),(405,492),(405,452),(400,415),(372,385))
solid=poly((392,345),(425,328),(470,332),(492,350),(505,365),(535,395),(565,402),(610,376),(626,386),(626,404),(606,412),(590,425),(540,425),(515,455),(415,452),(406,420),(398,370))
near=ell(563,487,52,69);far=ell(392,474,55,65)
body=((fg|solid)&panel)*(1-near);body[(far==1)&(poly((405,340),(520,340),(520,480),(440,492),(436,452),(405,452))==0)]=0
def feather(m):return np.clip(cv2.GaussianBlur(m.astype(np.float32),(0,0),1.0)*1.6-.45,0,1)
nobow=poly((529,296),(534,325),(541,345),(552,363),(563,373),(569,388),(585,386),(603,376),(612,366),(628,367),(633,384),(700,384),(700,190),(529,190))
wheels=((ell(563,487,51.5,67)|ell(392,474,53.5,63.5)))
under=poly((400,440),(560,440),(560,492),(400,492))
body2=np.maximum(body*(1-nobow),wheels|((fg&under)))
_h=cv2.cvtColor(c,cv2.COLOR_BGR2HSV);white=((_h[...,1]<60)&(_h[...,2]>165)).astype(np.uint8)
gap=cv2.dilate(white*poly((500,462),(556,462),(556,484),(500,484)),np.ones((5,5),np.uint8));c=c.copy();c[gap==1]=(38,60,120)
tail=cv2.dilate(white*poly((562,425),(625,400),(625,500),(562,500)),np.ones((9,9),np.uint8));body2=body2*(1-tail)
band=ell(557,488,66,71)*poly((470,480),(545,480),(560,562),(470,562))
L=[feather(body),feather(body2)]
M0=np.float64([[.5,0,X0],[0,.5,Y0],[0,0,1]])                   # crop px -> still px
V=np.float64([[1.875,0,0],[0,1108/576,-8],[0,0,1]])              # still px -> HD frame px
T5=np.float64([[1,0,-185],[0,1,0],[0,0,1]]);T2=np.float64([[.7,0,162],[0,.7,88],[0,0,1]])
tr=json.load(open('track.json'))
def smooth(a,n):
    a=np.array(a);p=np.pad(a,((n,n),(0,0),(0,0)),mode='reflect',reflect_type='odd');k=np.hanning(2*n+3)[1:-1];k/=k.sum()
    return np.stack([np.stack([np.convolve(p[:,i,j],k,'valid') for j in range(3)],-1) for i in range(2)],1)
TR={'s2':smooth(tr['s2'],6),'s5':smooth(tr['s5'],2)}
def comp(name,f,i,D=np.eye(3)):
    A=np.vstack([TR[name][i],[0,0,1]])@D@V@(T5 if name=='s5' else T2)@M0
    m=L[0 if name=='s5' else 1];q=cv2.warpAffine(m,A[:2],(1920,1080),flags=cv2.INTER_AREA if name=='s2' else cv2.INTER_LINEAR)
    s=cv2.warpAffine(c,A[:2],(1920,1080),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    f=f.astype(np.float32);hsv=cv2.cvtColor(f.astype(np.uint8),cv2.COLOR_BGR2HSV)
    P=lambda x,y:tuple((A@np.linalg.inv(M0)@[x,y,1])[:2])
    # the horse's tail and body stay in front of the wheel
    w=((hsv[...,1]<52)&(hsv[...,2]>150)).astype(np.uint8);w=cv2.morphologyEx(w,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    z=np.zeros((1080,1920),np.uint8);px=np.int32([P(566,440),P(606,405),P(700,400),P(700,570),P(560,570),P(560,470)]);cv2.fillPoly(z,[px],1)
    w=cv2.dilate(w*z,np.ones((7,7),np.uint8)).astype(np.float32);w=cv2.GaussianBlur(w,(0,0),1.2);q=q*(1-w)
    # remove whatever is left of the old, softer drawing around the clean one
    e=np.zeros((1080,1920),np.uint8)
    regs=[[(441,186),(534,186),(536,292),(452,300),(441,280)]]
    if name=='s5':regs+=[[(560,240),(618,240),(620,300),(612,306),(566,306),(558,300)],[(612,322),(640,212),(680,212),(682,322)]]
    for g in regs:cv2.fillPoly(e,[np.int32([P(*p) for p in g])],1)
    bg=(hsv[...,2]>222)&(hsv[...,0]>=4)&(hsv[...,0]<=27)&(hsv[...,1]>60)&(hsv[...,1]<152)
    old=cv2.dilate((~bg).astype(np.uint8),np.ones((7,7),np.uint8))
    m=((old==1)|(q>.02)).astype(np.uint8)*e
    if name=='s2':
        bd=cv2.warpAffine(band,A[:2],(1920,1080),flags=cv2.INTER_NEAREST);m|=bd
    ys,xs=np.where(m);y0,y1,x0,x1=max(0,ys.min()-14),ys.max()+14,max(0,xs.min()-14),min(1920,xs.max()+14)
    cr=f[y0:y1,x0:x1].astype(np.uint8);h_,w_=cr.shape[:2];sm=(w_//2,h_//2)
    fill=cv2.inpaint(cv2.resize(cr,sm,interpolation=cv2.INTER_AREA),(cv2.resize(m[y0:y1,x0:x1]*255,sm,interpolation=cv2.INTER_AREA)>0).astype(np.uint8),6,cv2.INPAINT_TELEA)
    fill=cv2.resize(fill,(w_,h_),interpolation=cv2.INTER_CUBIC).astype(np.float32);E=cv2.GaussianBlur(m[y0:y1,x0:x1].astype(np.float32),(0,0),1.2)[...,None]
    f[y0:y1,x0:x1]=f[y0:y1,x0:x1]*(1-E)+fill*E
    if name=='s5':
        z=np.zeros((1080,1920),np.uint8);cv2.fillPoly(z,[np.int32([P(500,446),P(560,446),P(560,488),P(500,488)])],1)
        z=cv2.dilate(z*((hsv[...,1]<100)&(hsv[...,2]>140)).astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32);z=cv2.GaussianBlur(z,(0,0),1.2)[...,None];f=f*(1-z)+np.float32([38,60,120])*z
    q=q[...,None];return (f*(1-q)+s*q).clip(0,255).astype(np.uint8)
def read(p):
    v=cv2.VideoCapture(p)
    while 1:
        k,f=v.read()
        if not k:return
        yield f
if __name__=='__main__':
    n=sys.argv[1]
    if len(sys.argv)>2:
        want=list(map(int,sys.argv[2].split(',')))
        o=[]
        for i,f in enumerate(read(f'hd/{n}.mp4')):
            if i in want:
                r=comp(n,f,i);x=int((np.vstack([TR[n][i],[0,0,1]])@V@(T5 if n=='s5' else T2)@[515,380,1])[0]);x=max(0,min(1920-960,x-450))
                o.append(np.hstack([f[250:1000,x:x+960],r[250:1000,x:x+960]]))
        cv2.imwrite(f'lk_{n}.png',cv2.resize(np.vstack(o),None,fx=.85,fy=.85,interpolation=cv2.INTER_AREA))
    else:
        w=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','24','-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p',f'hd/{n}_lock.mp4'],stdin=subprocess.PIPE)
        for i,f in enumerate(read(f'hd/{n}.mp4')):w.stdin.write(comp(n,f,i).tobytes())
        w.stdin.close();w.wait()
