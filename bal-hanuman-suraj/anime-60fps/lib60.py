import cv2,numpy as np,os,subprocess
OW,OH,FPS=1080,1920,60; SS=1920/1344; cv2.setNumThreads(1)
CW=1097; OX=-(CW-OW)/2
rng=np.random.default_rng(5)
def grainbank(k=10):
    L=[]
    for _ in range(k):
        n=cv2.GaussianBlur(rng.normal(size=(OH//2,OW//2)).astype(np.float32),(0,0),.7); L.append(cv2.resize(n,(OW,OH),interpolation=cv2.INTER_LINEAR)*.032)
    return L
GB=None
def film(x,t,sat=.94,warm=0.):   # rostrum camera and 35 mm print; grain is renewed 24 times a second like film
    global GB
    if GB is None: GB=grainbank()
    x=np.clip(x,0,255).astype(np.float32)/255
    s=cv2.resize(x,(OW//6,OH//6),interpolation=cv2.INTER_AREA); lum=s.max(2,keepdims=True); h=cv2.GaussianBlur(s*np.clip((lum-.80)/.20,0,1),(0,0),4.5); h=cv2.resize(h,(OW,OH),interpolation=cv2.INTER_LINEAR)
    x=1-(1-x)*(1-h*np.array([.08,.15,.26],np.float32))
    x=.035+.925*x; x+=.036*np.sin((x-.5)*np.float32(np.pi)); g=x.mean(2,keepdims=True); x=g+(x-g)*np.float32(sat)
    x=x*np.array([.95-warm,.985,1.015+warm],np.float32)+np.array([.010,.010,0],np.float32)*(1-g)
    f=int(t*24); n=GB[(f*7)%len(GB)]; 
    if f%2: n=n[::-1]
    if f%3==0: n=n[:,::-1]
    return ((x+n[...,None]*(1-.5*g)).clip(0,1)*255).astype(np.uint8)
class Out:
    def __init__(s,name):
        s.p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{OW}x{OH}','-r','60','-i','-','-c:v','libx264','-crf','15','-preset','fast','-threads','2','-pix_fmt','yuv420p','-g','60',name],stdin=subprocess.PIPE); s.n=0
    def __call__(s,x): s.p.stdin.write(x.tobytes()); s.n+=1
    def close(s): s.p.stdin.close(); s.p.wait()
def cam(z=1.,c=(540,960),d=(0,0),rot=0.):  # canvas (1097x1920) -> screen; z zoom about screen point c, d shift, rot in degrees
    a=np.radians(rot); R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*z; M=np.zeros((2,3)); M[:,:2]=R; c=np.array(c,float); M[:,2]=c+np.array(d)-R@(c-np.array([OX,0.])) ; return M
def warp(x,M,mode=cv2.BORDER_REFLECT_101,it=cv2.INTER_CUBIC): return cv2.warpAffine(x,M.astype(np.float32),(OW,OH),flags=it,borderMode=mode)
def shake(t,A,f=11.,tau=.16):  # damped oscillator (a camera on a spring)
    return (0,0) if t<0 or t>6*tau else (A*.45*np.exp(-t/tau)*np.sin(2*np.pi*f*.83*t+1.),A*np.exp(-t/tau)*np.cos(2*np.pi*f*t))
def drift(t,a=1.6): return (a*np.sin(t*1.7+.4)+a*.5*np.sin(t*3.1),a*np.sin(t*1.3+2)+a*.5*np.sin(t*2.7+1))
ease=lambda u:(lambda v:v**3*(v*(6*v-15)+10))(min(1,max(0,u)))
eo=lambda u:1-(1-min(1,max(0,u)))**3
def lines(o,F,r0,n,seed,w=(3,12),col=(250,253,255),al=.8,spread=1.):  # drawn speed lines converging on F
    g=np.random.default_rng(seed); lay=np.zeros((OH,OW),np.float32); F=np.array(F,float)
    for _ in range(n):
        th=g.uniform(0,2*np.pi); a=g.uniform(*r0); v=np.array([np.cos(th),np.sin(th)]); q=np.array([-v[1],v[0]])*g.uniform(*w); P=np.array([F+v*a,F+v*2600+q*3,F+v*2600-q*3]); cv2.fillPoly(lay,[np.int32(np.round(P*8))],1.,cv2.LINE_AA,3)
    return o*(1-lay[...,None]*al)+np.array(col,np.float32)*lay[...,None]*al
def flash(o,k,col=(235,250,255)): return o if k<=.002 else 255-(255-np.clip(o,0,255))*(1-min(1,k)*np.array(col,np.float32)/255)  # exposure flash (light adds, never greys)
_c={}
def draw(c,i):  # one finished drawing at output scale
    if (c,i) not in _c:
        if len(_c)>5: _c.clear()
        x=cv2.imread(f'v2/up/{c}_{i:04d}.jpg')
        if x is None:
            assert os.environ.get('PREV'),('missing drawing',c,i); q=f'fr/{c}/{i:04d}.'; x=cv2.resize(cv2.imread(q+('png' if os.path.exists(q+'png') else 'jpg')),(CW,OH),interpolation=cv2.INTER_CUBIC)
        _c[(c,i)]=x.astype(np.float32)
    return _c[(c,i)]
def matte(c,i):
    k=('m',c,i)
    if k not in _c: _c[k]=cv2.resize(cv2.imread(f'v2/mt/{c[0]}_{i:04d}.png',0),(CW,OH),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    return _c[k]
def bg(c,f):
    x=cv2.imread(f'v2/bg/{c}/{f:04d}.jpg')
    if x is None and c=='p': x=cv2.imread(f'v2/bg/{c}/{f-1:04d}.jpg')
    if x is None:
        assert os.environ.get('PREV'),('missing background',c,f); from time60 import MAPS; x=cv2.imread(f'fr/{c}/{min(int(MAPS[c][1](f/60)/2)*2,156):04d}.jpg')
    return cv2.resize(x,(CW,OH),interpolation=cv2.INTER_CUBIC).astype(np.float32)
def region(c,i,j,r=9): # held cel plus a thin ring that hides the in-between pose underneath
    k=('r',c,i)
    if k not in _c: u=np.maximum(matte(c,i),matte(c,j)); u=cv2.dilate((u>.35).astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))); _c[k]=cv2.GaussianBlur(u,(0,0),3.)[...,None]
    return _c[k]
