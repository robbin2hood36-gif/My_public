import cv2,numpy as np,onnxruntime as o,sys,os
from concurrent.futures import ProcessPoolExecutor
def init():
    global S; so=o.SessionOptions(); so.intra_op_num_threads=1; S=o.InferenceSession('../rs/m/isnetis.onnx',so,providers=['CPUExecutionProvider'])
def go(a):
    c,i=a; im=cv2.imread(f'fr/{c}/{i:04d}.jpg'); H,W=im.shape[:2]; N=1024; s=N/H; r=cv2.resize(im,(int(W*s),N),interpolation=cv2.INTER_AREA); p=np.zeros((N,N,3),np.float32); x=(N-r.shape[1])//2; p[:,x:x+r.shape[1]]=r[...,::-1]/255.
    m=S.run(None,{'img':p.transpose(2,0,1)[None]})[0][0,0][:,x:x+r.shape[1]]; m=cv2.resize(m,(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1); cv2.imwrite(f'v2/mt/{c}_{i:04d}.png',(m*255).astype(np.uint8)); return c,i,float((m>.5).mean())
if __name__=='__main__':
    os.makedirs('v2/mt',exist_ok=True); J=[(c,i) for c,n in (('s',124),('f',124),('r',124),('g',158),('p',98)) for i in range(0,n,2)]
    with ProcessPoolExecutor(3,initializer=init) as e:
        for r in e.map(go,J): print(*r,flush=True)
