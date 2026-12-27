import torch,sys,time,os,cv2,numpy as np
sys.argv=[sys.argv[0]]+sys.argv[1:]
src=open('upscale.py').read(); exec(src[:src.index("src,dst=")].replace("import torch,sys,time,subprocess,numpy as np",""))
def lst():
    R=lambda a,b:range(a,b,2); L=[]
    for c,a,b in (('b2',10,74),('h',0,62),('h',72,122),('m',16,46),('s',4,124),('f',2,108),('r',0,124),('g',0,158),('p2',0,98),('t2',2,76)): L+=[(c,i) for i in R(a,b)]
    return L
if __name__=='__main__':
    torch.set_num_threads(int(sys.argv[3])); k,m=int(sys.argv[1]),int(sys.argv[2]); os.makedirs('v2/up',exist_ok=True); L=[('plate',0)]+lst(); L=L[k::m]; t=time.time()
    if len(sys.argv)>4: L=L[:int(sys.argv[4])]
    with torch.inference_mode():
        for j,(c,i) in enumerate(L):
            q=f'v2/up/{c}_{i:04d}.jpg'
            if os.path.exists(q): continue
            p='ph/plate.png' if c=='plate' else f'fr/{c}/{i:04d}.png' if c in('b2','p2') else f'fr/{c}/{i:04d}.jpg'
            im=cv2.imread(p); full=cv2.resize(im,(1097,1920),interpolation=cv2.INTER_CUBIC); mk=f'v2/mt/{c[0]}_{i:04d}.png' if c in('s','f','r','g','p2') else f'ph/cel/{i:04d}.png' if c=='t2' else None; H,W=im.shape[:2]; X0,Y0,X1,Y1=0,0,W,H
            if mk and os.path.exists(mk):
                ys,xs=np.nonzero(cv2.imread(mk,0)>110); 
                if len(xs)>50: X0,Y0,X1,Y1=max(0,xs.min()-20)//4*4,max(0,ys.min()-20)//4*4,min(W,xs.max()+20),min(H,ys.max()+20)
            cr=im[Y0:Y1,X0:X1]; x=torch.from_numpy(cr[...,::-1].copy()).permute(2,0,1)[None].float().div(255).to(memory_format=torch.channels_last); y=(n(x)[0].clamp(0,1).permute(1,2,0)*255).numpy()[...,::-1]
            big=np.zeros((0,)); sx,sy=1097/W/4,1920/H/4; M=np.float32([[sx,0,X0*sx*4],[0,sy,Y0*sy*4]])
            y=cv2.GaussianBlur(y,(0,0),.9); w=cv2.warpAffine(y,M,(1097,1920),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); e=np.ones(cr.shape[:2],np.float32)
            if (X0,Y0,X1,Y1)!=(0,0,W,H):
                e=cv2.copyMakeBorder(np.ones((cr.shape[0]-12,cr.shape[1]-12),np.float32),6,6,6,6,cv2.BORDER_CONSTANT); e=cv2.GaussianBlur(e,(0,0),2.5)
                if X0==0: e[:,:12]=e[:,12:13]
                if X1==W: e[:,-12:]=e[:,-13:-12]
                if Y0==0: e[:12]=e[12:13]
                if Y1==H: e[-12:]=e[-13:-12]
            al=cv2.warpAffine(e,np.float32([[sx*4,0,X0*sx*4],[0,sy*4,Y0*sy*4]]),(1097,1920),borderMode=cv2.BORDER_CONSTANT)[...,None]
            cv2.imwrite(q,(full*(1-al)+w*al).clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,97])
        print(len(L),(time.time()-t)/max(1,len(L)),flush=True)
