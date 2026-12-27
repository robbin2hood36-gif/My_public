# render every shot in small chunks, 4 at a time, then join them and check the count
import json,subprocess as sp,os,sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'v2'); P=json.load(open('v2/plan.json')); only=sys.argv[1].split(',') if len(sys.argv)>1 else None
J=[]; order=[k for k in P if isinstance(P[k],list)]; names=[]
for n in order:
    N=P[n][1]; step=N if n in('l',) else 60   # the leap keeps state between frames, so it stays in one piece
    for a in range(0,N,step):
        q=f'v2/out/{n}_{a:04d}.mp4'; names.append((q,min(step,N-a)))
        if (only is None and not os.path.exists(q)) or (only and n in only): J.append((n,a,min(N,a+step),q))
def go(j):
    n,a,b,q=j; t=q[:-4]+'_part.mp4'; r=sp.run(['python3','v2/comp.py',n,str(a),str(b),t],capture_output=True,text=True)
    if r.returncode: print('FAIL',j,r.stderr[-400:]); return 1
    os.replace(t,q); return 0
J.sort(key=lambda j:-(j[2]-j[1]))
with ThreadPoolExecutor(4) as ex: bad=sum(ex.map(go,J))
print('chunks',len(J),'failed',bad)
if bad: sys.exit(1)
open('v2/out/list.txt','w').write(''.join(f"file '{os.path.abspath(q)}'\n" for q,_ in names))
for q,n in names:
    c=int(sp.check_output(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',q]).decode().strip().strip(','))
    if c!=n: print('COUNT',q,c,n); bad+=1
sp.check_call(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','v2/out/list.txt','-c','copy','v2/pic.mp4']); print('joined, bad =',bad)
