import cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import gaussian_filter1d, median_filter
from cord import SH, pts, warp, track, I
from cord2 import dense, normals, job, smp
P3={'A':dict(H=8.,K=2.8,u=(-.36,.93)),'B':dict(H=12.5,K=5.1,u=(0.,1.))}
def dist(q,shape):
    m=np.full(shape,255,np.uint8); cv2.polylines(m,[np.int32(np.round(q*8))],False,0,1,cv2.LINE_8,3); return cv2.distanceTransform(m,cv2.DIST_L2,5)
def fill(a):
    name,i,M,ob,ok=a; s=SH[name]; c=P3[name]; H,K,u=c['H'],c['K'],np.array(c['u'],np.float32); im=I(i); f=im.astype(np.float32)
    qb=dense(warp(pts(s['bad'],s['o']),M)); qb=qb+normals(qb)*ob[:,None]; qk=dense(warp(pts(s['keep'],s['o']),M)); qk=qk+normals(qk)*ok[:,None]
    db,dk=dist(qb.astype(np.float32),im.shape[:2]),dist(qk.astype(np.float32),im.shape[:2])
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); red=((h[...,0]<7)|(h[...,0]>172))&(h[...,1]>185); red=cv2.morphologyEx(red.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
    dark=cv2.morphologyEx((h[...,2]<75).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))>0; dark=cv2.dilate(dark.astype(np.uint8),np.ones((5,5),np.uint8))>0
    ys,xs=np.nonzero(db<H); keepout=(dk[ys,xs]<K)|red[ys,xs]|dark[ys,xs]; ys,xs=ys[~keepout],xs[~keepout]
    p=np.stack([xs,ys],1).astype(np.float32); blur=cv2.GaussianBlur(f,(0,0),.7)
    bad=((db<H+1)|(dk<K+1.5)|(cv2.dilate(red.astype(np.uint8),np.ones((5,5),np.uint8))>0)|dark)
    def march(sg):
        t=np.full(len(p),99.); 
        for k in range(1,46):
            q=np.int32(np.round(p+sg*k*u)); g=~bad[q[:,1],q[:,0]]&(t==99); t[g]=k
        q=p+sg*(t[:,None]+2)*u; return t,np.stack([smp(blur[...,z],q) for z in range(3)],-1)
    t1,s1=march(1); t2,s2=march(-1); w=(t2/(t1+t2)); w=np.where(t1==99,0.,np.where(t2==99,1.,w)); none=(t1==99)&(t2==99)
    new=s1*w[:,None]+s2*(1-w[:,None]); d=db[ys,xs]; al=np.clip((H-d)/1.2,0,1)*np.clip((dk[ys,xs]-K)/1.,0,1); al[none]=0
    f[ys,xs]=f[ys,xs]*(1-al[:,None])+new*al[:,None]
    cv2.imwrite(f'fr/n6c/{i:04d}.jpg',f.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,97])
if __name__=='__main__':
    import os,pickle
    with ProcessPoolExecutor(4) as e:
        if not os.path.exists('tr.pkl'):
            T={n:track(n) for n in SH}; R=list(e.map(job,[(n,i,T[n][i]) for n in T for i in T[n]],chunksize=4)); pickle.dump((T,R),open('tr.pkl','wb'))
        T,R=pickle.load(open('tr.pkl','rb')); G=[]
        for n in SH:
            r=sorted([x for x in R if x[0]==n],key=lambda x:x[1]); sm=lambda k: gaussian_filter1d(median_filter(np.stack([x[k] for x in r]),(5,1)),1,axis=0)
            b,kk=sm(2),sm(3); G+=[(n,x[1],T[n][x[1]],b[z],kk[z]) for z,x in enumerate(r)]
        list(e.map(fill,G,chunksize=4))
    A=[cv2.imread(f'fr/n6c/{i:04d}.jpg')[430:600,330:560] for i in (9,22,34,48,61)]
    B=[cv2.resize(cv2.imread(f'fr/n6c/{i:04d}.jpg')[560:800,230:555],(230,170),interpolation=cv2.INTER_AREA) for i in (66,72,78,84,90)]
    cv2.imwrite('back.png',cv2.resize(np.vstack([np.hstack(A),np.hstack(B)]),None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC))
