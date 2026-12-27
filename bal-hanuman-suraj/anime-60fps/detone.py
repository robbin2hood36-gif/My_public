import numpy as np
from scipy.io import wavfile
from scipy.signal import stft,istft
from scipy.ndimage import median_filter, uniform_filter1d
def detone(x,sr=48000,win=1.0,over=4.5):
    out=[]
    for c in range(2):
        f,t,Z=stft(x[:,c],sr,nperseg=4096,noverlap=3072); M=np.abs(Z); L=np.log(M+1e-7)
        k=max(3,int(win*sr/1024)|1)
        S=median_filter(L[:,::1],size=(1,k))              # what stays constant for ~1 s
        env=median_filter(S,size=(61,1))                  # spectral floor around each bin
        ex=np.clip(S-env-.35,0,None); ex[f<140]=0         # sustained tonal excess
        ex=np.maximum(ex,np.maximum(np.roll(ex,1,0),np.roll(ex,-1,0)))
        g=np.exp(-ex*1.6); g=uniform_filter1d(g,5,axis=1)
        _,y=istft(Z*g,sr,nperseg=4096,noverlap=3072); out.append(y[:len(x)])
    return np.stack(out,1)
if __name__=='__main__':
    for p in ('n2','n3'):
        sr,x=wavfile.read(p+'.wav'); y=detone(x.astype(float)); wavfile.write(p+'d.wav',sr,y.astype(np.float32)); print(p,abs(x).max(),abs(y).max())
