"""ElevenLabs Robin takes for every line: python3 gen.py <out_dir> <take,take..> [ids]. The key is injected by the network proxy."""
import json,sys,base64,subprocess,time,os
from concurrent.futures import ThreadPoolExecutor
out,takes=sys.argv[1],sys.argv[2].split(',');only=sys.argv[3].split(',') if len(sys.argv)>3 else None
L=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lines.json')))
SPEED=float(os.environ.get('SPEED','1'))
URL='https://api.elevenlabs.io/v1/text-to-speech/lKc8o9t3kQCr6a8DMcNi/with-timestamps?output_format=mp3_44100_128'
def one(a):
    l,k=a;p=f"{out}/{l['id']}_{k}"
    if os.path.exists(p+'.mp3'):return p+' cached'
    body=json.dumps({"text":l['tag']+' '+l['text'],"model_id":"eleven_v3","seed":1000+int(k),"voice_settings":{"stability":.5,"similarity_boost":.85,"speed":SPEED}})
    for n in range(4):
        r=subprocess.run(['curl','-sS','--max-time','60','-X','POST',URL,'-H','Content-Type: application/json','-d',body],capture_output=True,text=True).stdout
        try:d=json.loads(r)
        except Exception:d={'detail':r[:200]}
        if 'audio_base64' in d:
            open(p+'.mp3','wb').write(base64.b64decode(d['audio_base64']));json.dump(d['alignment'],open(p+'.json','w'));return None
        time.sleep(3*(n+1))
    return p+' FAIL '+str(d.get('detail'))[:200]
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(one,[(l,k) for l in L if not only or l['id'] in only for k in takes]):
        if r:print(r)
