import cv2, numpy as np, sys
from concurrent.futures import ProcessPoolExecutor
I=lambda i: cv2.imread(f'fr/n6/{i:04d}.jpg')
k=440/330
SH={'A':dict(r=(9,61),ref=34,o=(330,400),box=(330,440,560,620),
      bad=[(190,60),(150,75),(112,93),(80,110),(58,123),(40,136),(32,148)],keep=[(104,55),(106,75),(112,93),(130,125),(150,155),(166,178)],wb=10,wk=8),
    'B':dict(r=(62,123),ref=94,o=(200,560),box=(230,570,560,800),
      bad=[(k*x,k*y) for x,y in [(200,4),(170,30),(120,62),(85,86),(50,100),(30,113),(29,128)]],keep=[(k*x,k*y) for x,y in [(92,2),(98,26),(120,62),(160,97),(200,127),(222,138)]],wb=20,wk=15)}
def pts(p,o): return np.array([(x+o[0],y+o[1]) for x,y in p],np.float32)
def warp(p,M): return cv2.transform(p[None],M)[0]
def track(name):
    s=SH[name]; x0,y0,x1,y1=s['box']; out={}
    g=lambda i: cv2.GaussianBlur(cv2.cvtColor(I(i),cv2.COLOR_BGR2GRAY),(0,0),1.5)
    ref=g(s['ref'])
    f0=cv2.goodFeaturesToTrack(ref[y0:y1,x0:x1],80,.02,6)+np.array([[x0,y0]],np.float32)
    f0=f0.astype(np.float32)
    for d in (1,-1):
        M=np.float32([[1,0,0],[0,1,0]]); i=s['ref']; prev=ref; cur=f0.copy(); base=f0.copy()
        out[i]=M
        while s['r'][0]<=i+d<=s['r'][1]:
            i+=d; n=g(i); q,st,_=cv2.calcOpticalFlowPyrLK(prev,n,cur,None,winSize=(31,31),maxLevel=3)
            ok=st[:,0]==1; cur=q[ok]; base=base[ok]; prev=n
            M,_=cv2.estimateAffinePartial2D(base,cur,ransacReprojThreshold=2.5); out[i]=M.astype(np.float32)
    return out
def fix(a):
    i,name,M=a; s=SH[name]; im=I(i); b=np.zeros(im.shape[:2],np.uint8); kp=b.copy()
    cv2.polylines(b,[np.int32(np.round(warp(pts(s['bad'],s['o']),M)*8))],False,255,s['wb'],cv2.LINE_8,3)
    cv2.polylines(kp,[np.int32(np.round(warp(pts(s['keep'],s['o']),M)*8))],False,255,s['wk'],cv2.LINE_8,3)
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); hair=(h[...,2]<70)
    wide=cv2.dilate(b,np.ones((7,7),np.uint8)); white=(h[...,1]<95)&(h[...,2]>120)  # catch cord pixels just outside the band
    red=((h[...,0]<8)|(h[...,0]>172))&(h[...,1]>170)
    m=b.copy(); m[(wide>0)&white]=255; m=cv2.dilate(m,np.ones((3,3),np.uint8)); m[kp>0]=0; m[red]=0
    cv2.imwrite(f'fr/n6c/{i:04d}.jpg',cv2.inpaint(im,m,4,cv2.INPAINT_TELEA),[cv2.IMWRITE_JPEG_QUALITY,97])
if __name__=='__main__':
    J=[(i,n,M) for n in SH for i,M in track(n).items()]
    with ProcessPoolExecutor(4) as e: list(e.map(fix,J))
    A=[cv2.imread(f'fr/n6c/{i:04d}.jpg')[400:600,330:630] for i in (9,22,34,48,61)]
    B=[cv2.resize(cv2.imread(f'fr/n6c/{i:04d}.jpg')[560:830,200:605],(300,200),interpolation=cv2.INTER_AREA) for i in (62,78,94,110,123)]
    cv2.imwrite('back.png',cv2.resize(np.vstack([np.hstack(A),np.hstack(B)]),None,fx=1.3,fy=1.3))
