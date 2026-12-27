import numpy as np, json, sys
from scipy.signal import butter, sosfilt, sosfiltfilt
from scipy.io import wavfile
SR=48000; rng=np.random.default_rng(7)
def bp(x,lo,hi,o=2): return sosfiltfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x,axis=0)
def lp(x,f,o=2): return sosfiltfilt(butter(o,f,'low',fs=SR,output='sos'),x,axis=0)
def noise(n): return rng.standard_normal((n,2))
def norm(x,p=1.): return x*(p/(np.abs(x).max()+1e-9))
def T(d): return np.arange(int(d*SR))/SR
def slow(n,rate,lo=0.,hi=1.):
    k=max(3,int(n/SR*rate)+3); return np.interp(np.arange(n),np.linspace(0,n,k),rng.uniform(lo,hi,k))[:,None]
def sweep_noise(d,f):  # noise band whose centre follows f(u)
    n=int(d*SR); x=noise(n); out=np.zeros((n,2)); H=1024; W=np.hanning(2*H)[:,None]
    x=np.vstack([x,np.zeros((2*H,2))]); o=np.zeros((n+2*H,2)); fr=np.fft.rfftfreq(2*H,1/SR)
    for s in range(0,n,H):
        c=f(s/n); g=np.exp(-0.5*(np.log2(np.maximum(fr,20)/c)/0.55)**2)[:,None]
        o[s:s+2*H]+=np.fft.irfft(np.fft.rfft(x[s:s+2*H]*W,axis=0)*g,axis=0)
    return norm(o[:n])
def whoosh(d=.7,peak=.45,lo=250,hi=2200):
    u=T(d)/d; env=np.where(u<peak,(u/peak)**2.2,((1-u)/(1-peak))**1.6)[:,None]
    y=sweep_noise(d,lambda s:lo*(hi/lo)**(np.sin(np.pi*min(1,s/(2*peak)) ) if s<peak else (1-(s-peak)/(1-peak))**.7))
    pan=np.stack([1-.5*u,.5+.5*u],1); return norm(y*env*pan)
def wind(d,c=500,gust=1.2,bright=0.):
    n=int(d*SR); a=norm(bp(noise(n),c*.35,c*1.8)); b=norm(bp(noise(n),1200,4200))
    y=a*slow(n,gust,.35,1)+b*slow(n,gust,.0,.35+bright); return norm(y)
def flutter(d,rate=13):  # cloth
    n=int(d*SR); t=T(d); m=np.clip(np.sin(2*np.pi*(rate*t+.8*np.sin(2*np.pi*1.1*t))),0,1)**3
    return norm(bp(noise(n),300,2600)*m[:,None]*slow(n,3,.3,1))
def leaves(d,dens=38):
    n=int(d*SR); y=np.zeros((n,2))
    for _ in range(int(d*dens)):
        L=int(SR*rng.uniform(.015,.07)); s=rng.integers(0,max(1,n-L)); p=rng.uniform(.2,.8)
        g=noise(L)*np.hanning(L)[:,None]*rng.uniform(.2,1); y[s:s+L]+=g*[1-p,p]
    return norm(bp(y,2200,9000))
def birds(d):
    n=int(d*SR); y=np.zeros((n,2)); t0=.15
    while t0<d-.6:
        f0=rng.uniform(2700,4200); p=rng.uniform(.15,.85); amp=rng.uniform(.4,1)
        for k in range(rng.integers(2,6)):
            L=rng.uniform(.05,.11); t=T(L); s=int((t0+k*rng.uniform(.10,.15))*SR)
            f=f0*(1+.18*np.sin(np.pi*t/L*rng.choice([1,2])))
            g=np.sin(2*np.pi*np.cumsum(f)/SR)*np.hanning(len(t))*amp
            e=min(n,s+len(g)); 
            if s<n: y[s:e]+=g[:e-s,None]*[1-p,p]
        t0+=rng.uniform(.45,1.1)
    return norm(verb(y,.5,.35))
def verb(x,d=1.2,w=.3):
    n=int(d*SR); ir=noise(n)*np.exp(-5.5*T(d)/d)[:,None]; ir=lp(ir,6500); L=len(x)+n
    out=np.fft.irfft(np.fft.rfft(x,L,axis=0)*np.fft.rfft(ir,L,axis=0),L,axis=0); return x*(1-w)+norm(out,np.abs(x).max()+1e-9)[:len(x)]*w
def twinkle(d,k=14,f=(2200,6200)):  # unpitched scattered glints, not a melody
    n=int(d*SR); y=np.zeros((n,2))
    for _ in range(k):
        s=int(rng.uniform(0,max(.01,d-.35))*SR); t=T(.35); fq=rng.uniform(*f); p=rng.uniform(.1,.9)
        g=(np.sin(2*np.pi*fq*t)+.5*np.sin(2*np.pi*fq*2.76*t))*np.exp(-t*rng.uniform(12,22))*rng.uniform(.3,1)
        e=min(n,s+len(g)); y[s:e]+=g[:e-s,None]*[1-p,p]
    return norm(verb(y,1.0,.35))
def hum(d):  # fiery deep glow: low rumble + soft crackle air
    n=int(d*SR); return norm(norm(bp(noise(n),38,120,3))*slow(n,1.5,.7,1)+.16*norm(bp(noise(n),250,900))*slow(n,2.5,.2,1)+.05*leaves(d,20))
def shimmer(d): # rising air of light
    u=T(d)/d; return norm(sweep_noise(d,lambda s:1500*4**s)*(u**1.6)[:,None]+.55*twinkle(d,int(16*d))*(u**.8)[:,None])
def puff(d=.55): # cloud burst
    t=T(d); return norm(norm(lp(noise(len(t)),750))*np.exp(-t*8)[:,None]*np.minimum(1,t/.012)[:,None]+.4*whoosh(d,.2,400,1800))
def boom(d=1.1):
    t=T(d); f=95*np.exp(-t*5)+38; s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.5); return norm(s[:,None]+.35*norm(lp(noise(len(t)),420))*np.exp(-t*7)[:,None])
def creak(d=.6): # crouch: cloth tension + foot scrape
    t=T(d); return norm(bp(noise(len(t)),350,1700)*(np.sin(np.pi*t/d)**2)[:,None]*slow(len(t),18,.1,1))
def swish(d=.35): return whoosh(d,.4,500,2600)
def sniff(d=.22): 
    t=T(d); return norm(bp(noise(len(t)),1500,5200)*(np.sin(np.pi*(t/d)**.6)**1.5)[:,None])
def clap(d=.18): 
    t=T(d); return norm(verb(bp(noise(len(t)),700,3400)*np.exp(-t*60)[:,None],.15,.25))
def smack(d=.09):
    t=T(d); return norm(bp(noise(len(t)),900,3000)*np.exp(-t*70)[:,None])
def file(name):
    sr,x=wavfile.read(name+'.wav'); return norm(x.astype(float))
def render(cues,dur,out):
    m=np.zeros((int(dur*SR)+SR*4,2))
    for c in cues:
        k,a,g=c['k'],c['a'],10**(c['db']/20); kw={q:v for q,v in c.items() if q not in('k','a','db','fi','fo','cut')}
        y=file(k[2:]) if k.startswith('f:') else globals()[k](**kw)
        if 'cut' in c: y=y[:int(c['cut']*SR)]
        n=len(y); fi=int(c.get('fi',.005)*SR); fo=int(min(c.get('fo',.03)*SR,n)); y=y.copy(); y[:fi]*=np.linspace(0,1,fi)[:,None]; y[n-fo:]*=np.linspace(1,0,fo)[:,None]
        s=int(a*SR); 
        if s<0: y=y[-s:]; s=0
        m[s:s+len(y)]+=y[:len(m)-s]*g
    m=m[:int(dur*SR)]; wavfile.write(out,SR,m.astype(np.float32)); return m
