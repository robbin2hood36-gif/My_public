const {chromium}=require('playwright');const fs=require('fs');
const f=(p)=>'data:font/woff2;base64,'+fs.readFileSync(__dirname+'/node_modules/@fontsource/'+p).toString('base64');
const C=[
['c1','MAN <b>HAAR JAAYE?</b>','मन हार जाए... तो कृष्ण की ये बात याद रखना।'],
['c2','<b>KURUKSHETRA</b>','अपनों को सामने देख, अर्जुन ने धनुष रख दिया।'],
['c3','<b>KARM</b> KARO','“पार्थ! अधिकार कर्म पर है... फल पर नहीं।”'],
['c4','<b>UTHO</b>, PARTH!','“उठो... और अपना कर्म करो।”'],
['c5','PRAYAAS <b>AAPKA</b>','परिणाम नहीं... प्रयास आपके हाथ में है।']];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
for(const [id,a,h] of C){await p.setContent(`<style>
@font-face{font-family:Cz;font-weight:800;src:url(${f('cinzel/files/cinzel-latin-800-normal.woff2')})}
@font-face{font-family:Bd;font-weight:700;src:url(${f('baloo-2/files/baloo-2-devanagari-700-normal.woff2')})}
body{margin:0;background:transparent;width:1920px;height:1080px;position:relative}
.s{position:absolute;left:0;right:0;bottom:0;height:380px;background:linear-gradient(transparent,rgba(20,8,2,.72))}
.w{position:absolute;left:0;right:0;bottom:54px;text-align:center}
.a{font:800 76px Cz;color:#fff6e0;letter-spacing:3px;text-shadow:0 3px 14px #000c}.a b{color:#ffc93c;font-weight:800}
.h{font:700 52px Bd,sans-serif;color:#fff;text-shadow:0 2px 10px #000d;margin-top:2px}
.s.c2,.s.c5{top:0;bottom:auto;height:330px;background:linear-gradient(rgba(60,20,4,.55),transparent)}.w.c2,.w.c5{top:44px;bottom:auto}
.s.c3{left:760px;height:420px;background:radial-gradient(ellipse 62% 78% at 56% 82%,rgba(20,8,2,.8),transparent)}.w.c3{left:880px;right:0}
.m{position:absolute;${id=='c2'||id=='c5'?'left:38px;bottom:28px':'right:38px;top:30px'};font:800 20px Cz;color:#fff9;letter-spacing:3px}</style>
<div class='s ${id}'></div><div class='w ${id}'><div class=a>${a}</div><div class=h>${h}</div></div><div class=m>BRAMHAND KATHA</div>`);
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:id+'.png',omitBackground:true});}
await b.close()})();
