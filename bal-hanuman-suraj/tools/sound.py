import sys,json,subprocess,numpy as np
sys.path.insert(0,'.')
import sfx; from sfx import SR; from detone import detone
from scipy.io import wavfile
P=json.load(open('../rem/src/cuts.json')); fps=24; D=P['total']/fps; m=np.zeros((int((D+3)*SR),2))
t=lambda k:P[k][0]/fps; e=lambda k:P[k][1]/fps
def db(x): return 10**(x/20)
def rms(x): return np.sqrt((x**2).mean())+1e-9
def put(y,a,g,fi=.02,fo=.08):
    y=y.copy(); n=len(y); i,o=int(fi*SR),min(n,int(fo*SR)); y[:i]*=np.linspace(0,1,i)[:,None]; y[n-o:]*=np.linspace(1,0,o)[:,None]
    s=int(max(0,a)*SR); m[s:s+n]+=y[:len(m)-s]*g
cache={}
def src(p,a,b,sp=1.,tone=True):   # effects that Canva made for this very shot, music-like tones removed, tempo follows the picture
    key=(p,sp)
    if key not in cache:
        f=p+'.wav'
        if sp!=1:
            q=f'{p}_{sp}.wav'; subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'atempo={sp}','-c:a','pcm_f32le',q],check=True); f=q
        x=wavfile.read(f)[1].astype(float); cache[key]=detone(x) if tone else x
    y=cache[key]; return y[int(a/fps/sp*SR):int(b/fps/sp*SR)]
def shot(p,name,a,b,sp,lev,x=.12):  # level = target rms in dB
    L=e(name)-t(name); y=src(p,a,b,sp); y=y[:int((L+x)*SR)]; put(y,t(name)-.0,db(lev)/rms(y),.04,x)
S=lambda K_,a,g,fi=.01,fo=.05,**kw: put(getattr(sfx,K_)(**kw),a,db(g),fi,fo)
R=lambda n,a,g,cut=None: put(sfx.file(n) if cut is None else sfx.file(n)[:int(cut*SR)],a,db(g),.004,.1)
# --- scene 1: forest morning
top=t('launch')-.29  # take-off frame
S('birds',.1,-19,.3,.8,d=5.2); S('leaves',0,-25,.5,.8,d=6.5,dens=22); S('wind',0,-27,.5,1.,d=7.5,c=420)
S('shimmer',.0,-20,.05,.4,d=1.1); S('swish',1.95,-15); S('smack',2.55,-17); S('leaves',2.7,-15,.4,.8,d=2.6,dens=70); S('wind',2.6,-17,.6,.9,d=2.8,c=700)
S('flutter',3.0,-24,.2,.4,d=2.4,rate=9)
g=src('n2',24,47); put(g,3.55,db(-20)/rms(g),.03,.1)          # his giggle
# --- scene 2: crouch, leap
S('birds',t('leap'),-25,.1,.5,d=1.4); S('creak',t('leap')+.62,-14); S('swish',t('leap')+.55,-15)
S('shimmer',top-.8,-22,.1,.02,d=.8); R('boom_deep',top,-7,1.6); S('boom',top,-6); S('puff',top+.01,-9); R('curtain_swoosh',top-.12,-10,1.5); R('whoosh_slit',top+.02,-7)
S('leaves',top,-13,.01,.5,d=1.2,dens=120)
S('whoosh',t('launch')-.02,-5,d=.95,peak=.7,lo=280,hi=3600)
# --- flight
if 'burst' in P: shot('n4','burst',2,97,1.35,-19); shot('n4','front',99,187,1.5,-19)
if 'rear' in P: shot('n6','rear',10,108,1.45,-19)
if 'part' in P: shot('n7','part',1,106,1.3,-18)
shot('n2','soar',107,189,1.55,-20)
fa,fb=t('burst'),e('soar'); S('wind',fa-.1,-19,.3,.5,d=fb-fa+.3,c=800,gust=2.2,bright=.25); S('flutter',fa,-24,.2,.3,d=fb-fa,rate=17)
for k in ('burst','front','rear','part','fly','soar'):
    if k in P: S('whoosh',t(k)-.22,-9,d=.6,peak=.4,lo=300,hi=3000)
for fr in (21,66): S('puff',t('burst')+fr/1.35/fps,-8); 
# clouds split open: soft burst + tearing whoosh + the halves rolling away
for fr in (10,60,72):
    a=t('part')+fr/1.3/fps; S('puff',a,-6); S('whoosh',a-.05,-8,d=.8,peak=.3,lo=240,hi=3000); S('swish',a+.3,-17); S('wind',a+.1,-18,.1,.5,d=.8,c=1100)
S('puff',t('front')+.05,-6); S('whoosh',t('front')+.9,-8,d=1.5,peak=.92,lo=220,hi=3400)
S('whoosh',e('soar')-.8,-9,d=1.0,peak=.8,lo=260,hi=2800)
# --- space, bite
shot('n2','arrive',191,336,1.,-26,.3); shot('n3','bite',0,112,1.,-25,.2)
S('hum',t('arrive')-.2,-21,.4,.6,d=e('bite')-t('arrive')+.4); S('twinkle',t('arrive')+.3,-27,.1,.5,d=5.5,k=16); S('swish',t('arrive')+4.5,-19)
S('shimmer',t('hold')-1.35,-17,.1,.1,d=1.4)
# --- holding the sun
S('puff',t('hold'),-13); S('whoosh',t('hold')-.15,-10,d=1.0,peak=.35,lo=300,hi=2400)
shot('n3','hold',138,237,1.,-23,.2); shot('n3','final',239,334,1.,-23,.3)
S('wind',t('hold'),-24,.4,.8,d=D-t('hold')+.2,c=380); S('twinkle',t('hold')+.3,-25,.1,.4,d=D-t('hold')-.6,k=34)
S('swish',t('final')+.35,-17); S('shimmer',D-1.75,-13,.1,.05,d=1.35); S('puff',D-.42,-15)
m=m[:int(D*SR)]
T=[0,top-.35,top-.1,e('soar'),t('arrive')+.4,t('bite')-.3,t('bite'),t('bite')+3.3,t('bite')+3.6,D]; Gd=[8,8,0,0,3,3,5,5,3,3]
m*=10**(np.interp(np.arange(len(m))/SR,T,Gd)/20)[:,None]
n=int(.35*SR); m[-n:]*=np.linspace(1,0,n)[:,None]**1.5
wavfile.write('mix0.wav',SR,(m/max(1,abs(m).max())).astype(np.float32)); print('dur',D,'peak',abs(m).max())
