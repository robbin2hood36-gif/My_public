import sys,json; sys.path.insert(0,'v2'); from lib60 import *; import lib60; from time60 import MAPS,PULSE,mp,SB
Y=1920/1344; tab=lambda P,t:np.interp(t,[p[0] for p in P],[p[1] for p in P])
def two(c): return int(c/2+1e-6)*2
# ---------- hook, mango, hook 2 ----------
H1=mp([(0,0,''),(2.5,60,'l'),(3,60,'l')])
def h1(t,f):
    o=draw('h',two(H1(t))); S=np.array([890.,136.]); u=max(0,(t-2.55)/.30); d=drift(t,1.2)
    if u<=0: return warp(o,cam(1.02+.05*ease(t/2.55),(330,900),d))
    v=u**2.2; z=1.07*(372/69/1.07)**v; T=np.array([540.,823.]); s0=S+np.array([OX,0]); P=s0+(T-s0)*v; M=np.zeros((2,3)); M[:,:2]=np.eye(2)*z; M[:,2]=P-z*S; x=warp(o,M)
    return flash(x,.55*max(0,(u-.6)/.4),(150,225,255))
M1=mp([(0,16,''),(1.,40,'l')])
def m(t,f):
    o=draw('m',two(M1(t))); k=t/.09; z=1.03+.20*np.exp(-t/.07)*np.cos(2*np.pi*4.2*t); x=warp(o,cam(z+.03*t,(540,823),(0,0),1.6*np.sin(2*np.pi*1.1*t)*np.exp(-t*1.4))); return flash(x,.55*np.exp(-t/.05),(150,225,255))
H2=mp([(0,72,''),(1.8,118,'l')])
def h2(t,f): return warp(draw('h',two(H2(t))),cam(1.30+.06*ease(t/1.8),(330,960),drift(t,1.4)))
# ---------- leap (physics of the exposure sheet, position evaluated 60 times a second) ----------
G=json.load(open('ph/box.json')); BX={int(k):v for k,v in G.items()}
def lcel(i):
    k=('l',i)
    if k not in lib60._c:
        im=draw('t2',i).copy(); mk=cv2.resize(cv2.imread(f'ph/cel/{i:04d}.png',0),(CW,OH),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255; hard=(mk>.85).astype(np.float32); a=cv2.GaussianBlur(im*hard[...,None],(0,0),3.); b=cv2.GaussianBlur(hard,(0,0),3.)[...,None]; im=np.where(hard[...,None]>0,im,a/np.maximum(b,1e-3)); lib60._c[k]=(im.astype(np.float32),mk)
    return lib60._c[k]
PLT=None
def plate(t):
    global PLT
    if PLT is None:
        P=cv2.imread('v2/up/plate_0000.jpg').astype(np.float32); H=P.shape[0]; sky=np.zeros((H,3),np.float32)
        for y in range(H):
            r=P[y]; s=r[:,0]-r[:,2]; sky[y]=np.median(r[s>=np.quantile(s,.7)],0)
        sky=cv2.GaussianBlur(sky[:,None,:],(1,81),0); d=np.abs(P-sky).max(2); mk=np.clip((d-14)/22,0,1); lay=[]
        for y0,y1,v in ((215*Y,455*Y,4.2),(470*Y,668*Y,2.6)): q=np.zeros_like(mk); q[int(y0):int(y1)]=mk[int(y0):int(y1)]; lay.append((q,v))
        cov=np.clip(sum(cv2.dilate(q,np.ones((9,9),np.uint8)) for q,_ in lay),0,1)[...,None]; base=P*(1-cov)+np.repeat(sky,CW,1)*cov; PLT=(P,base,lay)
    P,base,lay=PLT; o=base.copy()
    for q,v in lay:
        M=np.float32([[1,0,v*t],[0,1,0]]); y0,y1=int(210*Y),int(675*Y); mm=cv2.warpAffine(q[y0:y1],M,(CW,y1-y0),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[...,None]; pp=cv2.warpAffine(P[y0:y1],M,(CW,y1-y0),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); o[y0:y1]=o[y0:y1]*(1-mm)+pp*mm
    return o
SHEET=[('stand',[2,4,6,8,10][i//3]) for i in range(14)]+[('dip',d) for d in (14,14,14,16,16,18,18,20,20,20)]+[('hold',[20,22,24,26,28,30,34][i//3]) for i in range(20)]+[('push',42)]*2
TO=len(SHEET)/24; CYC=[44,46,48,50,52,54,56,58,60,62,64,66]; CYC=CYC+CYC[-2:2:-1]
SUN=np.array([622.,84.]); B42=[197,664,430,1052]
def leapbox():
    mk=cv2.imread('ph/cel/0042.png',0); ys,xs=np.nonzero(mk>128); return [int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
b=B42=leapbox(); P0=np.array([(b[0]+b[2])/2+8,(b[1]+b[3])/2]); H0=b[3]-b[1]; V0,A,D=12.,30.,5.2
dist=lambda t:V0*t+.5*A*t*t; sc=lambda t:D/(D+dist(t)); pos=lambda t:SUN+(P0-SUN)*sc(t); ANG=np.arctan2(SUN[0]-P0[0],P0[1]-SUN[1]); UU=np.array([np.sin(ANG),-np.cos(ANG)]); WW=np.array([np.cos(ANG),np.sin(ANG)])
def paste(o,i,centre,k,st):   # stretch along the flight line, area preserved
    im,mk=lcel(i); bx=BX[i] if i!=42 else B42; q=np.array([(bx[0]+bx[2])/2,(bx[1]+bx[3])/2])*Y; L=(st*np.outer(UU,UU)+np.outer(WW,WW)/np.sqrt(st))*k; M=np.zeros((2,3)); M[:,:2]=L; M[:,2]=np.array(centre)*Y-L@q
    pad=10*Y; z=np.zeros_like(mk); z[int(max(0,bx[1]*Y-pad)):int(bx[3]*Y+pad),int(max(0,bx[0]*Y-pad)):int(bx[2]*Y+pad)]=1; mk=mk*z
    if k<.6: im=cv2.GaussianBlur(im,(0,0),.36/k); mk=cv2.GaussianBlur(mk,(0,0),.36/k)
    a=cv2.warpAffine(im,M.astype(np.float32),(CW,OH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); al=cv2.warpAffine(mk,M.astype(np.float32),(CW,OH),flags=cv2.INTER_LINEAR); al=np.clip((al-.25)/.6,0,1)[...,None] if k>.5 else al[...,None]
    return o*(1-al)+a*al
def ink(o,a,b,w,al):
    a,b=np.array(a),np.array(b); n=np.array([-(b-a)[1],(b-a)[0]]); n=n/(np.linalg.norm(n)+1e-6)*w; lay=np.zeros((OH,CW),np.float32); cv2.fillPoly(lay,[np.int32(np.round(np.array([a,b+n,b-n])*8))],1.,cv2.LINE_AA,3); return o*(1-lay[...,None]*al)+np.array([250,252,255],np.float32)*lay[...,None]*al
rd=lambda i:cv2.resize(cv2.imread(f'fr/t2/{i:04d}.jpg'),(CW,OH),interpolation=cv2.INTER_CUBIC).astype(np.float32)
def celhide(sd):   # the clip's own small figure is always covered by the clean plate, only its dust and leaves are used
    k=('ch',sd); q=f'ph/cel/{sd:04d}.png'
    if k not in lib60._c:
        if not os.path.exists(q): lib60._c[k]=np.zeros((OH,CW),np.float32)
        else: a=cv2.dilate((cv2.imread(q,0)>30).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(29,29))); lib60._c[k]=np.clip(cv2.GaussianBlur(cv2.resize(a.astype(np.float32),(CW,OH)),(0,0),4),0,1)
    return lib60._c[k]
def l(t,f):
    F=int(t*24+1e-6); foot=(238*Y,1125*Y)
    if F<len(SHEET):
        ph,d=SHEET[F]; bx=BX.get(d,B42)
        if ph!='push':
            im,mk=lcel(d); o=plate(t); sh=np.zeros((OH,CW),np.float32); cv2.ellipse(sh,(int((bx[0]+bx[2])/2*Y+18),int(bx[3]*Y-6)),(118,17),0,0,360,1.,-1,cv2.LINE_AA); sh=cv2.GaussianBlur(sh,(0,0),3)[...,None]*.38; o=o*(1-sh)+np.array([40,48,18],np.float32)*sh
            sy=1.; jx=0
            if ph=='hold': u=t-24/24; sy=1-.045*ease(u/.7)+.005*np.sin(2*np.pi*13*t)*min(1,u/.6); jx=1.6*max(0,u-.15)/.7*np.sin(2*np.pi*15*t)
            sx=1/sy; fx,fy=((bx[0]+bx[2])/2+18)*Y,bx[3]*Y; M=np.float32([[sx,0,fx*(1-sx)+jx],[0,sy,fy*(1-sy)]]); a=cv2.warpAffine(im,M,(CW,OH),flags=cv2.INTER_LINEAR); al=np.clip((cv2.warpAffine(mk,M,(CW,OH))-.25)/.6,0,1)[...,None]; o=o*(1-al)+a*al
            z=1.02+.055*ease((t-.9)/.95); return warp(o,cam(z,(500,330),drift(t,.9)))
        st=1.34; u=UU; ctr=np.array([232.,1140.])+u*H0*st*.5; o=plate(t); g=o.mean(2,keepdims=True); o=np.clip((g-60)*1.25,0,255)*np.array([1.,.97,.90],np.float32)*.55+110; o=paste(o.astype(np.float32),42,ctr,1.,st); x=warp(o,cam(1.05,(500,330),((-1)**f*4,(-1)**f*7)))
        y=lines(x,((232*Y+OX),1140*Y),(430,800),44,F,(3,11),al=.85); q=cv2.warpAffine(lcel(42)[1],np.float32([[1,0,0],[0,1,0]]),(CW,OH)); return y
    k=t-TO; s=sc(k); p=pos(k); sd=min(116,44+int(k*12)*2); base=plate(t); w=np.repeat(np.clip((np.arange(OH)/Y-(1005 if sd<=46 else 715))/25.,0,1)[:,None],CW,1).astype(np.float32)*(1-celhide(sd)); w=w[...,None]; o=base*(1-w)+rd(sd)*w
    st=1+.26*np.exp(-k/.07); d=CYC[int(k*12)%len(CYC)]; bx=BX[d]; kk=H0*s/(bx[3]-bx[1])
    if k<.5:
        for off,wd in ((-.30,5),(.02,9),(.33,5)): q0=pos(max(0,k-.11-.02*abs(off))); a0=(q0+WW*off*150*sc(max(0,k-.11)))*Y; a1=(p-UU*H0*s*.52+WW*off*150*s)*Y; o=ink(o,a0,a1,wd*s+1,.75*(1-k/.5))
    if s>.075: o=paste(o,d,p,kk,st); l.kg=k
    else:
        kg=getattr(l,'kg',None) or next(x/240 for x in range(1200) if sc(x/240)<=.075); u=k-kg; gi=min(123,110+2*int(u*12)); yy=np.clip((330-np.arange(OH))/40.,0,1)[:,None,None].astype(np.float32); o=o*(1-yy)+rd(gi)*yy
    d1=shake(k,15,10,.17); return warp(o,cam(1.02+.05*np.exp(-k/.12),(600,250),(d1[0]+drift(t,.8)[0],d1[1]+drift(t,.8)[1])))
LKG=next(x/240 for x in range(1200) if sc(x/240)<=.075)
# ---------- flying shots: painted sky moves at 60 fps, the character is a held cel ----------
def held(c,cl,t,f,skip=None):
    x=min(MAPS[c][1](t)/2,{'g':78,'p':48}.get(c,61)-.001); k=int(x+.03); B=bg(c,f)
    if skip and skip[0]<=2*k<=skip[1]: return B,x*2,k
    r=region(cl,2*k,2*min(k+1,int(x)+1)); return B*(1-r)+draw(cl,2*k)*r,x*2,k
def s(t,f):
    o,c,k=held('s','s',t,f,(72,84)); a=shake(t-2.60,9,9,.12); b=shake(t-SB,17,9,.2); d=drift(t,3.2); x=warp(o,cam(1.075+.02*np.sin(t*1.1)+.07*np.exp(-max(0,t-SB)/.09)*(t>=SB),(930,150),(d[0]+a[0]+b[0],d[1]+a[1]+b[1]),-1.3+2.2*ease(t/4.17)))
    return flash(x,.75*np.exp(-(t-SB)/.05)*(t>=SB)+.35*max(0,(t-2.75)/.167)*(2.75<=t<SB),(225,245,255))
def fr(t,f):
    o,c,k=held('f','f',t,f); d=drift(t,4.); a=shake(t,16,9,.2); x=warp(o,cam(1.03+.10*ease(t/3.9)+.16*np.exp(-t/.08),(540,860),(d[0]+a[0],d[1]+a[1]),.9*np.sin(t*1.3))); return flash(x,max(0,(t-3.68)/.22)**1.6,(200,240,255))
def r(t,f):
    o,c,k=held('r','r',t,f); a=shake(t-58/27.6,12,9,.2); d=drift(t,3.); S=np.array([546.,212.]); u=max(0,(t-3.85)/.55)
    if u<=0: x=warp(o,cam(1.03,(540,960),(d[0]*.8+a[0],d[1]*.8+a[1]),.7*np.sin(t*1.5)))
    else: v=u**2.4; z=1.03*(9/1.03)**v; q=S+np.array([OX,0]); q=np.array([540.,960.])+1.03*(q-np.array([540.,960.])); P=q+(np.array([540.,760.])-q)*v; M=np.zeros((2,3)); M[:,:2]=np.eye(2)*z; M[:,2]=P-z*S; x=warp(o,M,cv2.BORDER_REPLICATE)
    return flash(flash(x,np.exp(-t/.07)*(t<.4),(200,240,255)),max(0,(u-.55)/.45),(90,205,255))
GT=None
def gtab():
    global GT
    if GT is None:
        L=[]
        for i in range(0,158,2):
            b=(cv2.imread(f'v2/mt/g_{i:04d}.png',0)>128).astype(np.uint8); n,l_,s_,ce=cv2.connectedComponentsWithStats(b); j=1+s_[1:,4].argmax(); L.append((i,s_[j,3]*Y,ce[j][0]*Y,(s_[j,1]+s_[j,3]/2)*Y))
        L=np.array(L); 
        for q in (1,2,3): L[:,q]=np.convolve(np.pad(L[:,q],2,'edge'),[.1,.2,.4,.2,.1],'valid')
        GT=L
    return GT
def g(t,f):
    L=gtab(); x=min(MAPS['g'][1](t)/2,77.999); step=1 if t<PULSE[0] else 1; k=int(x+.03); c=2*x; H=np.interp(c,L[:,0],L[:,1]); cx,cy=np.interp(c,L[:,0],L[:,2]),np.interp(c,L[:,0],L[:,3]); hk,xk,yk=L[k,1:]
    B=bg('g',f); sp=0
    for p,a in zip(PULSE[:2],(.075,.06)):
        u=t-p-.2
        if u>0: sp+=a*np.exp(-u/.13)*np.sin(np.pi*min(1,u/.10)/2)
    z=H/hk*(1+sp); reg=region('g',2*k,2*min(k+1,78)); M=np.float32([[z,0,cx-z*xk],[0,z,cy-z*yk]])
    if abs(z-1)>.002: a=cv2.warpAffine(draw('g',2*k),M,(CW,OH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); al=cv2.warpAffine(reg,M,(CW,OH),borderMode=cv2.BORDER_REPLICATE)[...,None]
    else: a,al=draw('g',2*k),reg
    o=B*(1-al)+a*al; dx=dy=0; fl=0
    for p,A in zip(PULSE,(11,16,26)): e=shake(t-p,A,9.5,.22); dx+=e[0]; dy+=e[1]; fl+=(.42*np.exp(-(t-p)/.06) if t>=p else 0)
    d=drift(t,1.6); tr=1.5*max(0,min(1,(t-1.75)/.4))*(t<PULSE[0])*np.sin(2*np.pi*14*t)
    X=warp(o,cam(1.03+.14*(1-ease(t/1.7)),(540,620),(d[0]+dx+tr,d[1]+dy)))
    q=t-PULSE[2]
    if 0<=q<.05: gx=X.mean(2,keepdims=True); X=(255-gx)*np.array([.95,.62,.42],np.float32)*.9; X=lines(X,(540,1000),(520,900),50,3,(4,14),al=.9); return X
    X=flash(X,fl,(170,228,255)); return flash(X,np.exp(-t/.10)*(t<.6),(90,205,255))
# ---------- bite ----------
BM=mp([(0,10,''),(1.3,42,'l'),(1.9,58,'l'),(2.3,68,'l')])
RY=None
def rays(P,t,k,R0=165.):  # transmitted light: soft drawn rays behind the painted sun
    global RY
    if RY is None: yy,xx=np.mgrid[0:OH//4,0:OW//4].astype(np.float32); RY=(xx*4,yy*4)
    X,Yy=RY; a=np.arctan2(Yy-P[1],X-P[0]); d=np.hypot(X-P[0],Yy-P[1]); w=(np.sin(a*9+t*.55)*.5+.5)**6+.7*(np.sin(a*14-t*.35+1.7)*.5+.5)**9; h=.8*w*np.exp(-d/620)*np.clip((d-R0)/110,0,1)+.60*np.exp(-(d/330)**2); return cv2.resize((h*k).astype(np.float32),(OW,OH),interpolation=cv2.INTER_LINEAR)[...,None]
def b(t,f):
    c=BM(t); d=two(c) if t<2.3 else [68,66,64,66][int((t-2.3)*8)%4]; o=draw('b2',d); z=1.02+.24*ease((t-1.75)/1.7); dr=drift(t,1.4); tr=1.8*np.sin(2*np.pi*13*t)*ease((t-2.6)/.8); M=cam(z,(540,800),(dr[0]+tr,dr[1])); X=warp(o,M); S=M[:,:2]@np.array([543.*1.0,985.])+M[:,2]; k=.62*ease((t-1.9)/1.5)
    if k>.01: X=X+(255-X)*rays(S,t,k,172*z)*np.array([.42,.80,1.],np.float32)
    return flash(X,max(0,(t-3.5)/.2)**1.5,(190,238,255))
# ---------- play ----------
def p(t,f):
    o,c,k=held('p','p2',t,f); d=drift(t,2.); X=warp(o,cam(1.13-.10*ease(t/5.4),(540,900),d,.8*np.sin(t*1.05))); X=flash(X,np.exp(-t/.09)*(t<.6),(190,238,255)); return X*(1-ease((t-5.45)/.7))
SH=[('h1',h1,2.85),('m',m,1.0),('h2',h2,1.8),('l',l,TO+LKG+.85),('s',s,4.17),('f',fr,3.9),('r',r,4.4),('g',g,6.8),('b',b,3.7),('p',p,6.2)]
def frames(): return [(n,fn,round(d*60)) for n,fn,d in SH]
if __name__=='__main__':
    T0=0; W={}
    for n,fn,N in frames(): W[n]=(fn,N,T0); T0+=N
    json.dump({n:[v[2],v[1]] for n,v in W.items()}|{'total':T0,'TO':TO,'LKG':LKG},open('v2/plan.json','w')); print({n:v[1]/60 for n,v in W.items()},T0/60)
    if sys.argv[1]=='still':
        X=[]
        for a in sys.argv[2:]: n,t=a.split(':'); fn,N,_=W[n]; f=min(N-1,int(float(t)*60)); X.append(cv2.resize(film(fn(f/60,f),f/60),(int(sys.argv[0]=='') or 330,587),interpolation=cv2.INTER_AREA))
        R=[np.hstack(X[i:i+6]+[np.zeros_like(X[0])]*(6-len(X[i:i+6]))) for i in range(0,len(X),6)]; cv2.imwrite('v2/st.png',np.vstack(R))
    else:
        n,a,b_,name=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; fn,N,T=W[n]; o=Out(name)
        for f in range(a,min(b_,N)): o(film(fn(f/60,f),(T+f)/60))
        o.close(); print(name,o.n)
