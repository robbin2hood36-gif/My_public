import cv2,numpy as np,json
def frames(p):
    c=cv2.VideoCapture(p);o=[]
    while 1:
        k,f=c.read()
        if not k:return o
        o.append(f)
import sys
res={}
for name,box,pred in [('s2',(790,440,1130,900),None),('s5',(300,400,860,820),None)]:
    fr=frames(f'hd/{name}.mp4');g=[cv2.cvtColor(f,6) for f in fr];x0,y0,x1,y1=box
    M=[np.eye(2,3)];cur=np.eye(3);cum=[np.eye(3)];inl=[]
    for i in range(1,len(g)):
        c=cum[-1];m=np.zeros_like(g[0]);q=np.float32([[x0,y0],[x1,y0],[x1,y1],[x0,y1]])
        q=(c[:2,:2]@q.T+c[:2,2:]).T;cv2.fillPoly(m,[q.astype(np.int32)],255)
        p=cv2.goodFeaturesToTrack(g[i-1],400,.01,6,mask=m)
        p2,s,_=cv2.calcOpticalFlowPyrLK(g[i-1],g[i],p,None,winSize=(31,31),maxLevel=4)
        s=s.ravel()==1;A,ok=cv2.estimateAffinePartial2D(p[s],p2[s],ransacReprojThreshold=2);inl.append(ok.mean())
        cum.append(np.vstack([A,[0,0,1]])@c)
    res[name]=[c[:2].tolist() for c in cum]
    print(name,len(fr),'min inl',min(inl));
    for i in (0,16,32,48,64,80,95):
        c=cum[i];print(i,'scale',round(np.hypot(c[0,0],c[1,0]),4),'rot',round(np.degrees(np.arctan2(c[1,0],c[0,0])),2),'centre',(c[:2,:2]@[(x0+x1)/2,(y0+y1)/2]+c[:2,2]).round(1))
json.dump(res,open('track.json','w'))
