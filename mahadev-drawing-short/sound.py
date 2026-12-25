# pencil / brush scratch (filtered noise) under the recorded music. usage: sound.py music.wav out.wav
import sys,wave,numpy as np
w=wave.open(sys.argv[1]);sr=w.getframerate();ch=w.getnchannels();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float).reshape(-1,ch)/32768
n=len(x);t=np.arange(n)/sr;r=np.random.default_rng(7);N=np.fft.rfft(r.standard_normal(n));f=np.fft.rfftfreq(n,1/sr)
band=lambda lo,hi:np.fft.irfft(N*np.exp(-((np.log(np.maximum(f,1))-np.log((lo*hi)**.5))/np.log((hi/lo)**.5))**2),n)
pen=band(2200,6500);pen/=pen.std();br=band(500,2200);br/=br.std();e=np.zeros(n);b=np.zeros(n)
def strokes(env,a,z,lo,hi,s):
    q=np.random.default_rng(s);p=a
    while p<z:
        L=q.uniform(lo,hi);i,j=int(p*sr),min(n,int((p+L)*sr));u=np.linspace(0,1,j-i);env[i:j]=np.maximum(env[i:j],np.sin(np.pi*u)**.6*q.uniform(.5,1)*(1+.35*np.sin(u*L*2*np.pi*q.uniform(9,16))));p+=L+q.uniform(.02,.12)
strokes(e,.1,15.5,.16,.55,1);strokes(e,22.6,26.1,.12,.4,2);strokes(e,27.2,30.3,.15,.5,3);strokes(b,16.2,21,.2,.42,4);strokes(b,29.4,33.6,.25,.5,5)
k=np.hanning(400);k/=k.sum();s=np.convolve(e,k,'same')*pen*.011+np.convolve(b,k,'same')*br*.012
x=x+s[:,None];x/=max(1,np.abs(x).max()/.95)
o=wave.open(sys.argv[2],'wb');o.setnchannels(ch);o.setsampwidth(2);o.setframerate(sr);o.writeframes((x*32767).astype(np.int16).tobytes())
