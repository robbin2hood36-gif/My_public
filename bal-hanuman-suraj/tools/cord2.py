import cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import map_coordinates, gaussian_filter1d, median_filter
from cord import SH, pts, warp, track, I
N=90
def dense(p,n=N):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; t=np.linspace(0,d[-1],n)
    q=np.stack([np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1])],1); return gaussian_filter1d(q,3,axis=0,mode='nearest')
def normals(q):
    t=np.gradient(q,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]; return np.stack([-t[:,1],t[:,0]],1)
def smp(ch,p): return map_coordinates(ch,[p[...,1],p[...,0]],order=1,mode='nearest')
def refine(im,q,half,R):
    f=im.astype(np.float32); w=f.min(2)-.6*(f.max(2)-f.min(2))   # white-ness
    w=cv2.GaussianBlur(w,(0,0),half*.45); nr=normals(q); o=np.arange(-R,R+.1,.5)
    P=q[:,None]+nr[:,None]*o[None,:,None]; V=smp(w,P)-.8*abs(o)[None]
    # best smooth path (dynamic programming)
    C=V.copy(); B=np.zeros(C.shape,int); L=len(o); st=np.arange(-2,3)
    for i in range(1,len(q)):
        S=np.stack([np.pad(C[i-1],2,constant_values=-1e9)[2+s:2+s+L]-3*abs(s) for s in st]); a=S.argmax(0); B[i]=np.arange(L)+st[a]; C[i]+=S.max(0)
    j=C[-1].argmax(); path=[j]
    for i in range(len(q)-1,0,-1): j=B[i][j]; path.append(j)
    return gaussian_filter1d(o[np.array(path[::-1])],2.5)
def job(a):
    name,i,M=a; s=SH[name]; im=I(i); hb,hk=(2.5,2.5) if name=='A' else (5.5,5.5)
    qb=dense(warp(pts(s['bad'],s['o']),M)); qk=dense(warp(pts(s['keep'],s['o']),M))
    return name,i,refine(im,qb,hb,12 if name=='A' else 20),refine(im,qk,hk,7 if name=='A' else 20)
def fill(a):
    name,i,M,ob,ok=a; s=SH[name]; im=I(i); f=im.astype(np.float32); H=5.5 if name=='A' else 10.5; K=3.6 if name=='A' else 7.2
    qb=dense(warp(pts(s['bad'],s['o']),M)); qb=qb+normals(qb)*ob[:,None]; qk=dense(warp(pts(s['keep'],s['o']),M)); qk=qk+normals(qk)*ok[:,None]
    # extend the ends slightly (under hair / at the body edge)
    fine=dense(qb,400); nr=normals(fine); fk=dense(qk,400)
    x0,y0=np.int32(fine.min(0)-H-4); x1,y1=np.int32(fine.max(0)+H+5)
    X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); P=np.stack([X,Y],-1).astype(np.float32)
    D=((P[:,:,None]-fine[None,None])**2).sum(-1); j=D.argmin(-1); d=np.sqrt(D.min(-1)); sd=((P-fine[j])*nr[j]).sum(-1)
    dk=lambda p: np.sqrt(((p[...,None,:]-fk)**2).sum(-1).min(-1))
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); red=((hsv[...,0]<7)|(hsv[...,0]>172))&(hsv[...,1]>185)
    a1=fine[j]+nr[j]*(H+1.5); a2=fine[j]-nr[j]*(H+1.5)
    blur=cv2.GaussianBlur(f,(0,0),.8)
    s1=np.stack([smp(blur[...,c],a1) for c in range(3)],-1); s2=np.stack([smp(blur[...,c],a2) for c in range(3)],-1)
    b1=dk(a1)<K+1.5; b2=dk(a2)<K+1.5; w=np.clip((sd+H)/(2*H),0,1)[...,None]
    w=np.where(b1[...,None]&~b2[...,None],0,np.where(b2[...,None]&~b1[...,None],1,w))
    # where one side is hair or sky, copy the skin side up to the middle rather than a grey mix
    far=np.linalg.norm(s1-s2,axis=-1)>70; w=np.where(far[...,None],(w>.5).astype(np.float32),w)
    new=s1*w+s2*(1-w)
    al=np.clip((H-d)/1.2,0,1)*np.clip((dk(P)-K)/1.2,0,1)*(~red[y0:y1,x0:x1])
    f[y0:y1,x0:x1]=f[y0:y1,x0:x1]*(1-al[...,None])+new*al[...,None]
    cv2.imwrite(f'fr/n6c/{i:04d}.jpg',f.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,97])
if __name__=='__main__':
    T={n:track(n) for n in SH}; J=[(n,i,T[n][i]) for n in T for i in T[n]]
    with ProcessPoolExecutor(4) as e:
        R=list(e.map(job,J)); G=[]
        for n in SH:
            r=sorted([x for x in R if x[0]==n],key=lambda x:x[1]); sm=lambda k: gaussian_filter1d(median_filter(np.stack([x[k] for x in r]),(5,1)),1,axis=0)
            b,kk=sm(2),sm(3); G+=[(n,x[1],T[n][x[1]],b[z],kk[z]) for z,x in enumerate(r)]
        list(e.map(fill,G))
    A=[cv2.imread(f'fr/n6c/{i:04d}.jpg')[430:600,330:560] for i in (9,22,34,48,61)]
    B=[cv2.resize(cv2.imread(f'fr/n6c/{i:04d}.jpg')[560:800,230:555],(230,170),interpolation=cv2.INTER_AREA) for i in (62,78,94,110,123)]
    cv2.imwrite('back.png',cv2.resize(np.vstack([np.hstack(A),np.hstack(B)]),None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC))
