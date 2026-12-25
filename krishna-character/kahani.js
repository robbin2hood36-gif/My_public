// KAHANI KIT: short parts to tell a story with little work. A shot = place + character + a small sign + a slow zoom.
//   place(name,t,w,h,{z,cx,cy,...})  jagah('toofan'|'yamuna'|'parvat') ; returns a function for what stands in front
//   patra(t,u,{shot:'door'|'poora'|'aadha'|'chehra',x,y,zoom:[a,b],pose,exp,...})  Krishna, zooming from a to b while u goes 0..1
//   sanket(name,t,t0,t1,x,y,s)  chalk sign that fades in and out: 'prashna','varsha','parvat','deep'
//   varsha(t,w,h,amount)  rain ; bijli(t,[times])  lightning 0..1
{const u=(x,y)=>{const n=Math.hypot(x,y);return[x/n,y/n]};
// thinking: fist under the chin, other hand on the waist
const R=armTo(1,[268,446],[-14,14],u(-.34,-.94)),K=armTo(-1,[-452,486],[-196,808],u(.66,.75));
POSE.soch={aR:R.a,sR:R.s,aL:K.a,sL:K.s,hR:'fist',hL:'relax',front:1,lR:[.1,.02],lL:[.12,.03],lean:.01,hip:6,head:.05};
// lifting Govardhan on the little finger
POSE.uthaye={aR:[2.66,.3,-.02],aL:K.a,sL:K.s,hR:'kani',hL:'relax',lR:[.13,.04],lL:[.16,.05],lean:-.02,hip:-10,head:-.02}}
const tipV=(P,s,L=190)=>{let x=0,y=0,a=0;[[P[0],410],[P[1],350],[P[2],L]].forEach(([r,l])=>{a+=r;x+=Math.sin(a)*l;y+=Math.cos(a)*l});return[s*(252+x),188+y]};
EXP.chinta={...EXP.karuna,ly:.25};
lazy('skyT',()=>makeSky(['#1C1D3C','#2C2A56','#4A4076','#75608E','#463C62','#17172C'],'#15152C','#8F80B8',41.7,{sun:.22,cut:.38,sx:.5,sy:.5}));
lazy('skyS',()=>makeSky(['#34376A','#6A5A92','#B98098','#F2BE92','#E3A083','#5A4468'],'#4A3E6E','#FFD3AE',52.3,{sun:.8,cut:.47,sx:.55,sy:.46}));
const GH={t:'#8DA45C',b:'#35563E',s:'#16262E',l:'#E4E39A',r:'#F3EBB0'},RK={t:'#8A6A62',b:'#4C3546',s:'#1E1430',l:'#DDAA88',r:'#F0C8A0'};
// Govardhan: hill top, and the rock below it that shows when it is lifted. Base line at y = 0, 1200 wide
const hillTop=()=>S([[-610,20,1],[-566,-60],[-500,-86,1],[-452,-176],[-380,-196,1],[-330,-292],[-262,-316,1],[-200,-412],[-138,-420,1],[-84,-520],[-20,-560,1],[40,-548],[92,-470,1],[150,-452],[196,-372,1],[272,-344],[318,-262,1],[400,-226],[448,-140,1],[520,-104],[566,-40],[612,20,1]],true);
const G0=()=>on(mk(1400,1000),()=>{PX=1;g.translate(700,620);
  const U=S([[-600,0,1],[-520,70],[-430,96],[-350,176],[-250,190],[-170,262],[-60,276],[30,318],[120,268],[220,250],[300,180],[400,150],[470,82],[560,60],[604,0,1]],true);paint(U,RK,{n:70,w:7,fx:()=>{for(let i=0;i<34;i++){const x=-560+rnd(i)*1120,y=20+rnd(i+7)*220;ink(S([[x,y],[x+20,y+26],[x+8,y+60]]),1,5,'#1E1430',.9,.6);blob(arc(x-14,y+8,16,10),4,'#E0B090',.35)}}});
  for(let i=0;i<22;i++){const x=-500+i*47+rnd(i)*20,y=190*Math.cos(x/420)+20;ink(S([[x,y],[x+8*Math.sin(i),y+30],[x+14*Math.sin(i*2),y+58+30*rnd(i)]]),1,5,'#3A2636',.95)}
  const P=hillTop();paint(P,GH,{n:120,w:8,dir:1.1,da:.16,fx:()=>{
    [[[-20,-500],[-60,-380],[-120,-240],[-160,-60],[-170,20]],[[10,-500],[70,-360],[110,-200],[190,-40],[200,20]],[[-300,-250],[-330,-150],[-390,-40],[-400,20]],[[320,-250],[350,-150],[420,-40],[430,20]]].forEach((q,i)=>{blob(tube(S(q),v=>50+70*v),10,GH.s,.62);blob(tube(S(q.map(([x,y])=>[x-66,y+14])),v=>26+40*v),8,GH.l,.42)});
    for(let i=0;i<520;i++){const x=-600+1200*rnd(i*3),y=-480+500*Math.pow(rnd(i*5+1),.62),r=7+15*rnd(i*7),c=['#2F4A36','#47683E','#6F8C48','#A6B45E','#D9D480'][Math.floor(rnd(i*11)*4.99)];g.save();g.globalAlpha=.75;g.fillStyle=c;g.beginPath();g.ellipse(x,y,r*1.25,r*.7,rnd(i)-.5,0,TAU);g.fill();g.restore();if(i%6===0)ink(S([[x-r,y+r*.6],[x,y+r*.9],[x+r,y+r*.5]]),1,3,'#16262E',.8,.7)}
    [[-60,-330,300,-26],[214,-230,216,34],[-330,-160,150,-18]].forEach(([x,y,L,d])=>{for(let j=0;j<7;j++)ink(S([[x-7+j*2.4,y+4*rnd(j)],[x-8+j*2.8+d*.4,y+L*.45],[x-10+j*3.6+d,y+L*(.8+.2*rnd(j+3))]]),1,3.4,j%2?'#C9DCF4':'#F4FAFF',.8,.6);blob(arc(x+d+2,y+L,26,8),6,'#E4EEFF',.4)});
    [[-450,-60],[60,-250],[340,-110],[-190,-170]].forEach(([x,y],i)=>{const q=S([[x-40,y+26],[x-26,y-16,1],[x+6,y-30],[x+38,y-6,1],[x+44,y+26]],true);paint(q,RK,{k:.4,n:4,w:4,seed:i+2})})}});
  hatch([-480,-60],[-300,-210],9,26,46,3,.5);hatch([300,-210],[520,-60],10,-24,46,3,.5)});
lazy('GOV',()=>rough(G0()));
lazy('GOVT',()=>on(mk(1400,1000),()=>{g.drawImage(GOV,0,0);g.globalCompositeOperation='destination-out';g.fillStyle=lg(0,612,0,632,[0,'rgba(0,0,0,0)'],[1,'#000']);g.fillRect(0,612,1400,400)}));
const night=(c,a='#8E88BC',b='#5E5A94')=>on(mk(c.width,c.height),()=>{g.drawImage(c,0,0);g.globalCompositeOperation='multiply';g.fillStyle=lg(0,0,0,c.height*.8,[0,a],[1,b]);g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(c,0,0)});
lazy('GOVn',()=>night(GOV,'#A8A4D0','#6E689C'));lazy('GAONn',()=>night(GAON,'#D2CAE4','#B4A8D0'));lazy('GOVTn',()=>night(GOVT,'#A8A4D0','#5C5890'));
const gov=(x,y,s,up)=>{g.save();g.translate(x,y);g.scale(s,s);g.drawImage(up?GOVn:GOVTn,-700,-620);g.restore()};
// village: huts with a warm window, far trees; ground at y = 0
const HT={t:'#A8785E',b:'#5E4152',s:'#22162E',l:'#F2BE8E',r:'#FFD9A8'},TH={t:'#B99560',b:'#5E4A44',s:'#241A2C',l:'#F2D690',r:'#FFEBB8'};
const hut=(x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);paint(S([[-96,-104,1],[96,-104,1],[90,6,1],[-90,6,1]],true),HT,{k:.8,n:16,w:6});g.fillStyle='#2A1828';g.beginPath();g.moveTo(-26,6);g.lineTo(-26,-60);g.quadraticCurveTo(0,-86,26,-60);g.lineTo(26,6);g.fill();g.fillStyle=rg(0,-20,60,[0,'#FFC46A'],[.5,'rgba(255,150,60,.55)'],[1,'rgba(255,120,40,0)']);g.fillRect(-60,-80,120,90);
  const T=S([[-150,-84,1],[-90,-150],[0,-206],[90,-150],[150,-84,1],[70,-98],[0,-92],[-70,-98]],true);paint(T,TH,{k:.8,n:20,w:6});for(let i=-5;i<=5;i++)ink(S([[i*8,-196+Math.abs(i)*6],[i*17,-140],[i*26,-92+Math.abs(i)]]),1,3.4,'#3A2636',.8,.7);g.restore()};
lazy('GAON',()=>rough(on(mk(1400,900),()=>{PX=1;g.translate(160,0);const tree=(x,y,r,sd)=>{ink(S([[x,y+r*1.6],[x+6,y+r*.8],[x,y]]),1,r*.24,'#33243A',.2);for(let i=0;i<70;i++){const a=rnd(i+sd)*TAU,q=r*Math.sqrt(rnd(i+sd+40));g.fillStyle=['#2C3A44','#3C5048','#5C7050','#8A9660'][Math.floor(rnd(i+sd+9)*3.99*(1-.5*(q/r)*(Math.sin(a)>0?1:0)))];g.beginPath();g.ellipse(x+Math.cos(a)*q*1.15,y+Math.sin(a)*q*.8,r*.2,r*.13,rnd(i),0,TAU);g.fill()}};
  [[-60,230,110],[150,250,86],[930,220,120],[1100,250,96],[700,268,70]].forEach(([x,y,r],i)=>tree(x,y,r,i*77+3));
  const Q=S([[-160,420,1],[100,386],[420,408],[760,380],[1240,414,1],[1240,900,1],[-160,900,1]],true);paint(Q,{t:'#5E6A4C',b:'#241E34',s:'#141224',l:'#A9A878',r:'#D8D09A'},{n:60,w:5});[[70,424,.9],[270,400,.66],[840,404,.72],[1020,440,1.0]].forEach(a=>hut(...a));
  for(let i=0;i<260;i++){const x=-150+1380*rnd(i),y=430+430*rnd(i+3),s=.4+1.1*(y-420)/400;ink(S([[x,y],[x+5*s*(rnd(i)-.5)*3,y-16*s],[x+16*s*(rnd(i+9)-.5),y-32*s]]),1,4*s,i%3?'#1E2A2E':'#7C8A58',.9,.8)}})));
// people and cows under the hill, small and dark
const log1=(x,y,s,i,t)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=['#3A2440','#4A2A3C','#2E2444'][i%3];g.beginPath();g.ellipse(0,-34,12,34,0,0,TAU);g.fill();g.beginPath();g.arc(0,-78,10,0,TAU);g.fill();const a=8*Math.sin(t*3+i);ink(S([[-8,-56],[-20,-84],[-14,-110+a]]),1,6,g.fillStyle,.2);ink(S([[8,-56],[20,-84],[14,-110-a]]),1,6,g.fillStyle,.2);g.restore()};
const gai=(x,y,s,f)=>{g.save();g.translate(x,y);g.scale(s*f,s);g.fillStyle='#D8C4C8';g.beginPath();g.ellipse(0,-44,40,20,0,0,TAU);g.fill();[-28,-16,18,30].forEach(q=>g.fillRect(q-4,-36,8,36));g.beginPath();g.ellipse(48,-62,17,10,.5,0,TAU);g.fill();ink(S([[44,-72],[40,-86],[50,-92]]),1,4,'#6A4A50',.4);ink(S([[-40,-52],[-52,-34],[-48,-14]]),1,4,'#B09AA4',.4);g.restore()};
function varsha(t,w,h,a=1,o={}){g.save();g.setTransform(1,0,0,1,0,0);g.lineCap='round';for(let L=0;L<2;L++){const n=[90,46][L]*a;g.strokeStyle=['rgba(190,200,240,.34)','rgba(225,232,255,.5)'][L];g.lineWidth=[2,3.4][L];g.beginPath();for(let i=0;i<n;i++){const v=[1.7,2.5][L],q=(t*v+rnd(i+L*99))%1,x=rnd(i*3+L*7)*w*1.25-q*.12*w,y=q*h*1.2-.1*h,l=[60,110][L];if(o.gap&&x>o.gap[0]&&x<o.gap[1])continue;g.moveTo(x,y);g.lineTo(x-l*.1,y+l)}g.stroke()}g.restore()}
const bijli=(t,T)=>T.reduce((m,q)=>Math.max(m,t<q?0:Math.exp(-(t-q)*9)*(.6+.4*Math.cos((t-q)*70))),0);
function vajra(t,T,x,y,s){const a=bijli(t,T);if(a<.12)return;const P=[[x,y]];for(let i=1;i<9;i++)P.push([x+s*(rnd(i+Math.floor(T.findLast(q=>q<=t)*7))-.5)*120+i*8*s,y+i*62*s]);g.save();g.globalAlpha=Math.min(1,a*1.4);g.globalCompositeOperation='lighter';ink(P,1,26*s,'#7F78E0',.8,.35);ink(P,1,8*s,'#F4F0FF',.8);g.restore()}
// chalk signs beside the head
function sanket(n,t,a,b,x,y,s=1){const v=ss(k(t,a,a+.25))*(1-ss(k(t,b-.25,b)));if(v<=0)return;const C='#FFF6E6',L=(P,q=9)=>ink(wob(S(P),1.2,3),1,q,C,.25);g.save();g.translate(x,y+6*Math.sin(t*2.4));g.scale(s*(.86+.14*v),s*(.86+.14*v));g.globalAlpha=v;g.shadowColor='rgba(255,220,160,.7)';g.shadowBlur=18;
  if(n==='prashna'){L([[-34,-44],[-22,-78],[14,-88],[42,-62],[34,-30],[6,-8],[2,22]],15);g.fillStyle=C;g.beginPath();g.arc(2,56,10,0,TAU);g.fill()}
  if(n==='varsha'){L([[-74,10],[-92,-18],[-70,-46],[-44,-44],[-24,-82],[24,-82],[44,-48],[76,-46],[92,-14],[72,10],[-74,10]]);for(let i=0;i<4;i++){const q=(t*1.6+i*.27)%1;L([[-54+i*36,28+q*30],[-60+i*36,52+q*30]],7)}}
  if(n==='parvat'){L([[-96,50],[-54,-6],[-34,-20],[4,-76],[34,-30],[54,-14],[96,50],[-96,50]]);L([[-14,-50],[2,-36],[18,-52]],6);for(let i=0;i<7;i++){const q=-Math.PI*(.1+.8*i/6),r=112+8*Math.sin(t*6+i);L([[Math.cos(q)*r,-6+Math.sin(q)*r],[Math.cos(q)*(r+30),-6+Math.sin(q)*(r+30)]],8)}}
  if(n==='deep'){L([[-60,20],[-40,48],[40,48],[60,20],[-60,20]]);L([[0,14],[-20,-20],[0,-66],[20,-20],[0,14]])}
  g.restore()}
const RAAT={top:'#FBECEC',mid:'#E4BDB6',low:'#8A76AA',key:'rgba(255,184,112,.62)',rim:'#FFC48A'};
const SHOT={door:[0,1100,.2],poora:[0,860,.52],aadha:[0,250,.92],chehra:[0,-150,1.9]};
function patra(t,u,o){const[x,y,z]=SHOT[o.shot||'aadha'],[a,b]=o.zoom||[1,1.1],Z=z*lerp(a,b,ss(u));VR(1080,1920,x+(o.x||0),y+(o.y||0),Z,{t,wind:o.wind??1,pose:o.pose||POSE.khada,exp:o.exp||EXP.shaant,head:o.head||0,turn:o.turn||0,shadow:o.shadow},o.light||RAAT)}
function jagah(n,t,w,h,o={}){const c=(p,f)=>{const z=1+((o.z||1)-1)*p;g.save();g.translate(w/2,h/2);g.scale(z,z);g.translate(-w/2-(o.cx||0)*p,-h/2-(o.cy||0)*p);f();g.restore()};
  if(n==='yamuna')return tat(t,w,h,o.z||1,540+(o.cx||0),960,{tree:false});
  c(.3,()=>g.drawImage(n==='saaf'?skyS:skyT,-60,-60,1200,2060));if(o.bolt)c(.3,()=>vajra(t,o.bolt,760,150,1.2));
  c(.5,()=>{if(o.gov!==false){if(o.under)o.under();if(o.blur)g.filter=`blur(${o.blur}px)`;gov(540,1130-(o.lift||0),.86,o.lift>0)}});if(o.mid)c(.7,o.mid);
  c(1,()=>{if(o.blur)g.filter=`blur(${o.blur}px)`;g.drawImage(GAONn,-160,820+(o.gy||0),1400,1100)});const f=o.bolt?bijli(t,o.bolt):0;if(f>.02)flash(f*.42,'190,186,255');return()=>{}}
// ---- example story: Govardhan, 16 seconds, five shots
const DG=16,CG=[0,3.2,5.4,9.6,12.5],BJ=[.7,2.3,4.6,10.0];
function deepak(t,u){g.fillStyle=lg(0,0,0,1920,[0,'#1A1630'],[.55,'#33263F'],[1,'#120E20']);g.fillRect(0,0,1080,1920);const fl=(1-.72*ss(k(u,.35,.95)))*(1+.12*Math.sin(t*17)+.08*Math.sin(t*29)),wx=26*Math.sin(t*7)+40*ss(k(u,.3,.6));
  g.save();g.translate(540,1130);const z=1+.1*u;g.scale(z,z);g.fillStyle=rg(0,-90,760,[0,`rgba(255,170,80,${.6*fl})`],[.4,`rgba(200,90,60,${.28*fl})`],[1,'rgba(90,40,60,0)']);g.fillRect(-900,-1000,1800,1700);
  g.drawImage(CHAUKHAT,-1000,40);g.save();g.globalAlpha=.5;g.fillStyle='#120A18';g.beginPath();g.ellipse(6,104,170,22,0,0,TAU);g.fill();g.restore();put('diya');[[-330,112,1.9,'marigold'],[-245,140,1.4,'jasmine'],[290,126,2.0,'rosebud'],[384,104,1.4,'marigold'],[232,150,1.4,'jasmine'],[-410,96,1.3,'rosebud']].forEach(([x,y,s,n],i)=>{g.save();g.translate(x,y);g.rotate(.06*Math.sin(t*3+i));g.scale(s*1.5,s*1.2);put(n);g.restore()});
  g.save();g.globalCompositeOperation='lighter';const F=(s,c,a)=>{g.globalAlpha=a;poly(S([[0,-46],[-34*s,-86],[-22*s+wx*.3,-150*fl-30],[wx,-46-230*s*fl,1],[26*s+wx*.3,-140*fl-30],[34*s,-86]],true),c)};g.filter='blur(6px)';F(1.15,'#FF7A2A',.6);g.filter='none';F(.86,'#FFB347',.9);F(.5,'#FFF3C4',1);g.restore();g.restore()}
lazy('CHAUKHAT',()=>rough(on(mk(2000,1100),()=>{PX=1;g.translate(1000,0);const M={t:'#8A5A54',b:'#2A1C34',s:'#1A1028',l:'#F0A878',r:'#FFCB98'};paint(S([[-1000,40,1],[-400,30],[0,34],[500,28],[1000,40,1],[1000,300,1],[-1000,300,1]],true),M,{n:80,w:7,dir:.05});paint(S([[-1000,290,1],[0,300],[1000,290,1],[1000,1100,1],[-1000,1100,1]],true),{...M,t:'#5C3C46'},{n:60,w:7,dir:.05});for(let i=0;i<26;i++){const x=-980+rnd(i)*1960,y=60+rnd(i+5)*900;ink(S([[x,y],[x+90,y+6],[x+190,y-4]]),1,4,'#1A1028',.9,.5)}for(let i=-7;i<8;i++){const x=i*84;ink(S([[x,200],[x+22,150],[x+44,200],[x+22,240],[x,200]]),1,6,'#F2D8B8',.3,.55)}})));
sprite('diya',-260,-90,260,150,()=>{paint(S([[-190,-60],[-110,-40],[0,-34],[120,-42],[214,-78,1],[176,30],[90,92],[0,104],[-90,92],[-170,30]],true),{t:'#C9764A',b:'#6A3440',s:'#2A1424',l:'#FFC68A',r:'#FFE0A8'},{n:50,w:7});paint(S([[-176,-58],[-60,-78],[80,-78],[206,-76,1],[110,-40],[0,-32],[-110,-38]],true),{t:'#7A3E34',b:'#4A2230',s:'#1E0E1C',l:'#FFB870',r:'#FFD9A0'},{k:.5,n:10,w:5});for(let i=-3;i<=3;i++)pearl(i*40,34-Math.abs(i)*7,7)},1.6);
// rock ceiling close by, its lowest point at 0,0
lazy('CHHAT',()=>rough(on(mk(2000,900),()=>{PX=1;g.translate(1000,780);const P=S([[-1000,-800,1],[1000,-800,1],[1000,-190,1],[820,-130],[700,-160],[560,-70],[400,-96],[250,-20],[120,-34],[0,0],[-130,-46],[-280,-30],[-420,-110],[-560,-76],[-720,-170],[-860,-140],[-1000,-210,1]],true);paint(P,RK,{n:110,w:10,k:1.6,fx:()=>{for(let i=0;i<60;i++){const x=-960+rnd(i)*1920,y=-760+rnd(i+7)*640;blob(S([[x-70,y],[x-20,y-40],[x+60,y-26],[x+84,y+20],[x+10,y+40]],true),8,i%2?RK.l:RK.s,i%2?.28:.5);ink(S([[x-70,y+4],[x-10,y+40],[x+80,y+22]]),1,6,'#1E1430',.9,.6)}}});
  for(let i=0;i<30;i++){const x=-940+i*64+30*rnd(i),y=-150*Math.pow(Math.abs(x)/1000,1.2)-34;ink(S([[x,y-10],[x+14*Math.sin(i),y+40],[x+22*Math.sin(i*2),y+80+70*rnd(i)]]),1,8,'#3A2636',.95);if(i%3===0)for(let j=0;j<4;j++){g.fillStyle='#6F8C48';g.beginPath();g.ellipse(x+16*Math.sin(i)+(j%2?10:-10),y+24+j*18,12,6,j%2?.5:-.5,0,TAU);g.fill()}}})));
function govFrame(T){const w=1080,h=1920;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,w,h);let s=0;while(CG[s+1]&&T>=CG[s+1])s++;const t=T,u=k(T,CG[s],CG[s+1]||DG),v=T-CG[s];let vig='#4a3c5c';
  if(s===0){jagah('toofan',t,w,h,{z:1+.12*u,bolt:BJ});g.save();g.translate(540,960);g.scale(1+.12*u,1+.12*u);patraAt(t,0,600,.15,{pose:POSE.khada,wind:2.2});g.restore();varsha(t,w,h,1.3);const a=ss(k(v,.5,.8))*(1-ss(k(v,2.8,3.1)));if(a){g.save();g.globalAlpha=a;label('ब्रज में घनघोर वर्षा',70,1740,58,{box:1});g.restore()}}
  else if(s===1){deepak(t,u);varsha(t,w,h,.9)}
  else if(s===2){jagah('toofan',t,w,h,{z:1.5+.1*u,cy:-60,blur:7,bolt:BJ});const e=seq(v,[[0,'chinta'],[1.5,'shaant',.5],[2.7,'manohar',.5]]);patra(t,u,{shot:'aadha',x:-30,y:-20,zoom:[.98,1.12],pose:POSE.soch,exp:e,head:.02*Math.sin(t*.9)-.05*ss(k(v,2.4,2.8)),wind:1.6});varsha(t,w,h,.7);
    sanket('varsha',t,CG[2]+.4,CG[2]+1.35,895,470,.95);sanket('prashna',t,CG[2]+1.4,CG[2]+2.4,895,480,1.1);sanket('parvat',t,CG[2]+2.6,CG[3]+.3,895,480,.92)}
  else if(s===3){const L=ss(k(v,.35,2.4)),q=(1-ss(k(v,2.2,2.8)))*ss(k(v,.1,.4))*7,sx=q*Math.sin(t*61),sy=q*Math.cos(t*53);g.save();g.translate(sx,sy);const lift=20+471*L;
    jagah('toofan',t,w,h,{z:1.001,bolt:BJ,lift,gy:60,under:()=>{g.save();g.globalCompositeOperation='lighter';g.fillStyle=rg(560,1160,430,[0,`rgba(255,196,110,${.75*L})`],[.5,`rgba(255,140,80,${.28*L})`],[1,'rgba(255,120,60,0)']);g.fillRect(100,700,900,900);g.restore();patraAt(t,493,1376,.15,{pose:POSE.uthaye,wind:2})}});g.save();if(L>.25){const a=ss(k(L,.25,.7));g.save();g.globalAlpha=a;for(let i=0;i<14;i++)log1(250+i*46+(i>6?70:0),1330+20*rnd(i),.62,i,t);gai(210,1372,.8,1);gai(860,1376,.8,-1);gai(330,1390,.7,1);g.restore()}
      for(let i=0;i<26;i++){const p=(rnd(i)+v*.5)%1,x=140+800*rnd(i+3);g.fillStyle=`rgba(150,120,130,${.34*(1-p)*ss(k(v,.2,.6))*(1-ss(k(v,2.3,2.9)))})`;g.beginPath();g.arc(x,1180-lift*.4+p*160,26+60*p,0,TAU);g.fill()}
      g.restore();g.restore();varsha(t,w,h,1.1);if(v<.4)flash(.5*(1-v/.4),'255,240,215')}
  else{const z=lerp(.8,.86,ss(u)),b=4*Math.sin(t*1.5),P=POSE.uthaye,q=tipV(P.aR,1);jagah('toofan',t,w,h,{z:1.25,blur:6,gov:false,gy:120});varsha(t,w,h,1.4,{gap:[230,900]});g.save();g.globalCompositeOperation='lighter';g.fillStyle=rg(540,820,1000,[0,'rgba(255,186,110,.5)'],[.5,'rgba(230,120,90,.2)'],[1,'rgba(160,80,90,0)']);g.fillRect(0,0,w,h);g.restore();
    const cx=150,cy=250;VR(w,h,cx,cy,z,{t,wind:1.2,pose:P,exp:seq(v,[[0,'shaant'],[.7,'manohar',.6]])},{...DUSK});g.save();g.translate(w/2,h/2);g.scale(z,z);g.translate(-cx,-cy);g.translate(q[0]-10,q[1]+4+b);g.drawImage(CHHAT,-1000,-780);g.globalCompositeOperation='lighter';g.fillStyle=rg(0,0,200,[0,'rgba(255,226,150,.8)'],[.3,'rgba(255,180,90,.3)'],[1,'rgba(255,150,60,0)']);g.fillRect(-200,-200,400,400);g.restore();petals(t,7,w,h,.9);
    const a=ss(k(v,1.5,2.1));if(a){g.save();g.globalAlpha=a;g.translate(540,1700);g.textAlign='center';g.font='120px Yatra';g.lineJoin='round';g.strokeStyle='rgba(40,16,40,.85)';g.lineWidth=18;g.strokeText('जय श्री कृष्ण',0,0);g.fillStyle='#FFE9BE';g.fillText('जय श्री कृष्ण',0,0);g.restore()}}
  grade(w,h,{bloom:.2,vig});flash(1-ss(k(T,0,.35)),'10,8,20');flash(ss(k(T,DG-.5,DG-.03)),'10,8,20')}
// small figure whose feet stand at screen point x,y (origin = screen centre)
function patraAt(t,x,y,z,o){g.save();g.translate(x,y);g.scale(z,z);g.translate(0,-2300);krishnaShadow(o.pose);lit(()=>krishna({fit:'vraj',z,t,wind:o.wind,pose:o.pose,exp:EXP.shaant}),{...RAAT,floor:2400,rimW:2});g.restore()}
if(location.hash.startsWith('#govardhan'))window.renderFrame=govFrame;
