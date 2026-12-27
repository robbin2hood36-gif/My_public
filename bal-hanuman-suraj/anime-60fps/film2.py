# sound effects only (no music, no voice): every cue is tied to a picture event of plan.json
import sys,json; sys.path.insert(0,'.'); sys.path.insert(0,'../v2')
import numpy as np, sfx, os; from sfx import SR,bp,lp,noise,norm,slow; from detone import detone; from scipy.io import wavfile
P=json.load(open('../v2/plan.json')); t0=lambda k:P[k][0]/60; ln=lambda k:P[k][1]/60; D=P['total']/60; m=np.zeros((int((D+3)*SR),2))
def put(y,a,g,fi=.01,fo=.08):
    y=y.copy()
    if a<0: y=y[int(-a*SR):]; a=0
    n=len(y); i,o=int(fi*SR),min(n,int(fo*SR)); y[:i]*=np.linspace(0,1,i)[:,None]; y[n-o:]*=np.linspace(1,0,o)[:,None]; s=int(a*SR); m[s:s+n]+=y[:max(0,len(m)-s)]*10**(g/20)
S=lambda K,a,g,fi=.01,fo=.08,**k: put(getattr(sfx,K)(**k),a,g,fi,fo)
R=lambda n,a,g,cut=9.,fo=.12: put(sfx.file(n)[:int(cut*SR)],a,g,.004,fo)
def clip(c,a,b,at,db,fi=.05,fo=.15):  # natural sound recorded with the shot, steady tones removed
    x=wavfile.read(f'../v2/a_{c}.wav')[1].astype(float); x=detone(x)[int(a*SR):int(b*SR)]; r=np.sqrt((x**2).mean())+1e-9; put(x/r*10**(db/20),at,0,fi,fo)
def ring(d,f0=70,f1=34):  # deep breath of growing: low swell, air and sub drop, unpitched
    n=int(d*SR); u=np.arange(n)/n; f=f0*(f1/f0)**u; s=np.sin(2*np.pi*np.cumsum(f)/SR); return norm((s*np.exp(-u*3.2))[:,None]+.5*norm(lp(noise(n),300))*np.exp(-u*4)[:,None]+.18*norm(bp(noise(n),900,5000))*(np.exp(-u*7))[:,None])
def fire(d): n=int(d*SR); return norm(norm(bp(noise(n),45,170,3))*slow(n,2.,.6,1)+.22*norm(bp(noise(n),300,1300))*slow(n,5,.1,1)+.10*norm(bp((np.random.default_rng(3).random((n,2))>.9994)*1.,900,6000)))
sfx.fire,sfx.ring=fire,ring
# hook
h=t0('h1'); S('birds',h+.05,-20,.25,.6,d=2.6); S('leaves',h,-25,.3,.5,d=2.85,dens=26); S('wind',h,-26,.3,.5,d=2.85,c=430); S('shimmer',h+1.0,-23,.1,.25,d=1.5); S('swish',h+1.35,-22); R('swish_soft',h+2.50,-14,.6); S('whoosh',h+2.45,-11,d=.5,peak=.85,lo=300,hi=3600)
M=t0('m'); S('puff',M,-13); S('twinkle',M+.05,-15,.01,.3,d=.95,k=14); S('leaves',M+.05,-22,.05,.2,d=.8,dens=60); S('creak',M+.12,-22,d=.4)
H=t0('h2'); S('birds',H,-22,.1,.4,d=1.7); S('wind',H,-26,.1,.4,d=1.8,c=430); S('smack',H+.95,-17); S('swish',H+.72,-20)
# leap: near silence during the hold, then everything at once
L=t0('l'); top=L+P['TO']-2/24; S('birds',L,-22,.1,.25,d=.95); S('leaves',L,-25,.1,.2,d=1.0,dens=24); S('swish',L+.58,-15); S('creak',L+.80,-13); S('creak',L+1.35,-19,d=.45); S('smack',L+.98,-20)
R('boom_deep',top,-4,1.9); S('boom',top,-4); S('puff',top,-6); R('curtain_swoosh',top-.06,-9,1.5); R('whoosh_slit',top+.02,-6,1.2); S('whoosh',top,-4,d=1.5,peak=.18,lo=260,hi=3800); S('leaves',top+.12,-12,.05,1.1,d=2.2,dens=120); S('wind',top+.2,-19,.2,.6,d=2.3,c=520)
sun=L+P['TO']+P['LKG']; S('twinkle',sun,-15,.005,.4,d=.8,k=9)
# side flight
s=t0('s'); S('whoosh',s-.18,-7,d=.7,peak=.35,lo=280,hi=3200); clip('s',.15,2.75,s,-21); S('wind',s,-14,.12,.2,d=2.8,c=900,gust=2.2,bright=.25); S('flutter',s,-21,.1,.2,d=2.7,rate=17)
S('puff',s+.35,-13); S('swish',s+1.3,-19); S('puff',s+2.58,-6); put(lp(sfx.wind(.35,c=300),420),s+2.66,-15,.02,.05)
b=s+2.917; R('boom_deep',b,-9,1.2); S('puff',b,-3); S('whoosh',b-.05,-5,d=1.0,peak=.22,lo=260,hi=3600); S('wind',b,-14,.02,.2,d=1.3,c=950,gust=2.,bright=.25); S('flutter',b+.05,-20,.05,.2,d=1.2,rate=18)
# front
f=t0('f'); R('whoosh_cut',f-.05,-7,.9); S('puff',f,-6); clip('f',.1,1.55,f,-22,.05,.4); S('wind',f,-15,.05,.3,d=3.95,c=820,gust=2.4,bright=.22); S('flutter',f,-20,.05,.3,d=3.8,rate=15); S('swish',f+1.05,-22)
for q in (.8,1.9,2.8): S('whoosh',f+q,-14,d=.55,peak=.5,lo=260,hi=2200)
S('shimmer',f+2.35,-13,.1,.06,d=1.5)
# rear
r=t0('r'); S('puff',r,-9); clip('r',.05,4.3,r,-22); S('wind',r,-14,.03,.2,d=4.35,c=880,gust=2.2,bright=.25); S('flutter',r,-20,.05,.2,d=4.3,rate=16); c=r+2.05; S('whoosh',c-.35,-9,d=.6,peak=.6,lo=250,hi=2600); S('puff',c,-3); S('boom',c,-13,d=.7); S('swish',c+.25,-16)
S('fire',r+2.4,-20,1.2,.1,d=2.0); S('shimmer',r+2.95,-9,.1,.04,d=1.45); S('whoosh',r+3.72,-7,d=.75,peak=.85,lo=200,hi=3000)
# awe and growth
g=t0('g'); S('boom',g,-12,d=1.1); S('fire',g,-15,.15,.6,d=7.0); clip('g',.1,1.6,g+.1,-29); S('creak',g+1.78,-17,d=.45); S('shimmer',g+1.45,-19,.1,.02,d=.8)
for k,(p,a) in enumerate(((2.3,-7),(3.2,-5),(4.24,-1.5))):
    R('boom_deep',g+p,a-1,2.2,.6); put(sfx.ring(1.3+.5*k,74-8*k,36-4*k),g+p,a-1,.004,.4); S('whoosh',g+p-.02,a-6,d=.8+.25*k,peak=.25,lo=180,hi=2400-300*k); S('twinkle',g+p+.1,a-17,.01,.3,d=1.0,k=10); S('flutter',g+p+.05,a-15,.05,.3,d=.7+.2*k,rate=12-3*k)
R('hit_low',g+4.24,-6,1.5); S('wind',g+4.4,-18,.3,.5,d=2.4,c=260)
# bite
B=t0('b'); S('fire',B,-22,.1,.4,d=3.75); S('twinkle',B+.05,-20,.01,.3,d=.9,k=8); S('swish',B+1.25,-17); S('sniff',B+1.5,-17,d=.45); S('shimmer',B+2.0,-12,.15,.02,d=1.66); clip('b',.5,1.3,B+.1,-31)
# play
p=t0('p'); S('puff',p,-11); S('whoosh',p-.05,-12,d=1.0,peak=.3,lo=260,hi=2200); S('fire',p,-25,.2,1.,d=6.2); S('wind',p,-21,.3,1.2,d=6.2,c=360,gust=.7); clip('p',.05,2.5,p+.12,-22,.03,.5); S('twinkle',p+.4,-22,.1,.8,d=5.0,k=22)
for q in (.75,1.75,2.75): S('swish',p+q,-24,d=.5)
m=m[:int(D*SR)]
# "ma": the air drops away just before the big hits
def dip(a,b,db): i,j=int(a*SR),int(b*SR); k=int(.05*SR); e=np.ones(j-i)*10**(db/20); e[:k]=np.linspace(1,10**(db/20),k); m[i:j]*=e[:,None]
dip(top-.42,top-.075,-9); dip(g+4.02,g+4.235,-9)
n=int(.7*SR); m[-n:]*=np.linspace(1,0,n)[:,None]**1.3
# soft limiter, then level
x=m; env=np.abs(x).max(1); w=int(.006*SR); from scipy.ndimage import maximum_filter1d,uniform_filter1d
def lim(x,c): e=maximum_filter1d(np.abs(x).max(1),2*w+1); g=np.minimum(1,c/np.maximum(e,1e-9)); return x*uniform_filter1d(g,w)[:,None]
x=lim(x,np.quantile(env,.985)*1.35); wavfile.write('film2.wav',SR,(x/np.abs(x).max()*.8).astype(np.float32)); print('dur',D)
