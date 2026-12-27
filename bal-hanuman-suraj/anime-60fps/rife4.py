import cv2,numpy as np,onnxruntime as o,sys,os; sys.path.insert(0,'v2'); from time60 import MAPS,FPS
def I(c,i):
    p=f'fr/{c}2/{i:04d}.png'; return cv2.imread(p if os.path.exists(p) else f'fr/{c}/{i:04d}.jpg')
T=lambda x:x[...,::-1].transpose(2,0,1)[None].astype(np.float32)/255
so=o.SessionOptions(); so.intra_op_num_threads=int(sys.argv[2]); S=o.InferenceSession('../rs/rife/r49.onnx',so,providers=['CPUExecutionProvider'])
for c in sys.argv[1]:
    os.makedirs(f'v2/bg/{c}',exist_ok=True); D,m=MAPS[c]; N=round(D*FPS); last=None
    for f in range(N):
        q=f'v2/bg/{c}/{f:04d}.jpg'
        if os.path.exists(q) or (c=='p' and f%2): continue
        x=m(f/FPS)/2; x=min(x,{'g':78,'p':48}.get(c,61)-.001); k=int(x); u=x-k; k,u=(k,u) if u<.97 else (k+1,0)
        if u<.03 or (c=='g' and k<18): r=I(c,2*k)
        else:
            if last!=k: A,B=T(I(c,2*k)),T(I(c,2*k+2)); last=k
            r=(S.run(None,{'img0':A,'img1':B,'timestep':np.array([u],np.float32)})[0][0].transpose(1,2,0)[...,::-1].clip(0,1)*255).round().astype(np.uint8)
        cv2.imwrite(q,r,[cv2.IMWRITE_JPEG_QUALITY,97])
    print(c,N,flush=True)
