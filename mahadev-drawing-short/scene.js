// the film: sketch -> pen -> colour -> face -> bel tree -> Kailash night, alive
const DUR=46, TX=560, GY=1640;
const mk=(w=1080,h=1920)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const on=(c,f)=>{const o=g;g=c.getContext('2d');g.save();f();g.restore();g=o;return c};
// ---- tree skeleton
const TW={t0:23.2,ink:26.6,br0:26.4,br1:29.6};
const BR=[];(()=>{let id=0;
  const grow=(x,y,a,L,w,d,t)=>{const s=++id,P=[[x,y]],n=4;let q=a;for(let i=1;i<=n;i++){q=a+(rnd(s*3.1+i)-.5)*.7+(i/n)*(a>-Math.PI/2?-.12:.12);P.push([P[i-1][0]+Math.cos(q)*L/n,P[i-1][1]+Math.sin(q)*L/n])}
    const len=.62*L/200,e=P[n];BR.push({C:S(P,false,5),w0:w,w1:w*.55,d,t0:t,t1:t+len});
    if(d<5){const m=d<2?3:2;for(let i=0;i<m;i++){const sp=m===3?(i-1)*.62:(i-.5)*.9;grow(e[0],e[1],q*.75+(-Math.PI/2)*.25+sp+(rnd(s*7+i)-.5)*.35,L*(.66+.2*rnd(s*5+i)),w*.55*(m===3&&i===1?1:.86),d+1,t+len*.92)}}
    else BR[BR.length-1].tip=1};
  [[-52,1080,-2.35,385,112],[-22,1070,-1.84,395,88],[30,1070,-1.32,400,90],[60,1085,-.78,385,112]].forEach((q,i)=>grow(TX+q[0],q[1],q[2],q[3],q[4],1,0));
  const M=Math.max(...BR.map(b=>b.t1));BR.forEach(b=>{b.t0/=M;b.t1/=M;b.P=tube(b.C,u=>lerp(b.w0,b.w1,u))})})();
const TRUNK=S([[TX-118,1000,1],[TX-112,1080],[TX-102,1200],[TX-98,1340],[TX-108,GY-130],[TX-140,GY-30],[TX-190,GY+20,1],[TX-90,GY+6],[TX+20,GY+26],[TX+110,GY+4],[TX+205,GY+20,1],[TX+150,GY-30],[TX+116,GY-130],[TX+104,1340],[TX+106,1200],[TX+116,1080],[TX+124,1000,1],[TX+66,972],[TX,962],[TX-60,972]],true);
const TSIDE=TRUNK.slice(0,TRUNK.findIndex(p=>p[0]>TX+123&&p[1]<=1001)+1);
const BK='#5A3620',BKS='#33190F',BKL='#9A6238';
const tubeEnd=(b,p)=>{const n=Math.max(3,Math.ceil(b.C.length*p));return tube(b.C.slice(0,n),u=>lerp(b.w0,b.w1,u*p)*(p<1?Math.sqrt(1-u*.8):1))};
const strip=(P,a,b)=>{const m=P.length-1,h=m>>1,o=[],q=[];for(let i=0;i<h;i++){const L=P[i],R=P[m-1-i],f=u=>[lerp(L[0],R[0],u),lerp(L[1],R[1],u)];o.push(f(a));q.unshift(f(b))}return[...o,...q]};
const limb=(b,P)=>{poly(P,BK);const lf=P[0][0]>P[P.length-2][0]; // which edge faces the light (left)
  poly(strip(P,...(lf?[0,.3]:[.7,1])),BKS,.8);poly(strip(P,...(lf?[.86,1]:[0,.14])),BKL,.55);const h=(P.length-1)>>1;ink(P.slice(0,h),1,3.4,INK,.2);ink(P.slice(h,P.length-1),1,3.4,INK,.2)};
const byD=BR.slice().sort((a,b)=>b.d-a.d);
const treeWood=on(mk(),()=>{trunk(1);byD.forEach(b=>limb(b,b.P))});
function trunk(p){brush(TRUNK,p,BK);if(p>=1){cel(TRUNK,-34,-6,BKS,.85);cel(TRUNK,14,0,BKL,.6);inside(TRUNK,()=>{for(let i=0;i<34;i++){const x=TX-140+i*8.6+8*rnd(i),y=1000+rnd(i+50)*480,L=70+rnd(i+90)*150;ink(S([[x,y],[x+10*(rnd(i+3)-.5)-4,y+L/2],[x+14*(rnd(i+5)-.5),y+L]]),1,4.5,i%3?BKS:BKL,1,.6)}});ink(TSIDE,1,4.4,INK,.3)}}
// ---- bel leaves: three leaflets
function bel(x,y,s,a,c,rib='rgba(255,255,220,.45)',edge){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);[-1.05,1.05,0].forEach(r=>{g.save();g.rotate(r);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-9,-8,-7,-22,0,-30);g.bezierCurveTo(7,-22,9,-8,0,0);g.fillStyle=c;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1.3;g.stroke()}g.strokeStyle=rib;g.lineWidth=1;g.beginPath();g.moveTo(0,-2);g.lineTo(0,-25);g.stroke();g.restore()});g.strokeStyle=edge||c;g.lineWidth=1.8;g.beginPath();g.moveTo(0,0);g.lineTo(0,12);g.stroke();g.restore()}
// ---- canopy: clumps of leaves in three depths
const CL=[];(()=>{const add=(x,y,r,z)=>CL.push({x,y,r,z});
  [[90,640,190],[330,470,230],[600,380,250],[860,500,230],[1010,700,190],[540,640,220],[210,820,150],[900,860,140]].forEach(q=>add(...q,0));
  [[40,560,150],[210,430,160],[420,290,170],[680,260,175],[890,390,160],[1050,580,150],[90,790,120],[1010,810,120]].forEach(q=>add(...q,1));
  [[130,300,120],[330,170,140],[560,120,150],[800,170,140],[985,300,120],[20,420,110],[1070,440,110],[300,600,90],[800,640,90],[545,330,110],[40,690,90],[1045,700,90]].forEach(q=>add(...q,2))})();
const scal=c=>{const n=Math.round(c.r/13),o=[];for(let i=0;i<=n*8;i++){const a=i/(n*8)*TAU,R=c.r*(.9+.12*Math.abs(Math.sin(a*n/2+c.x)));o.push([c.x+R*Math.cos(a),c.y+R*Math.sin(a)*.86])}o.push([...o[0]]);return o};
CL.forEach(c=>c.P=scal(c));
const TON=[['#1C4A35','#123527','#2B6444'],['#2C6B41','#1C4D33','#439155'],['#3F8C4B','#296B3E','#74BE5E']];
const canopy=[0,1,2].map(z=>on(mk(1240,1100),()=>{g.translate(80,60);const L=CL.filter(c=>c.z===z),T=TON[z];L.forEach(c=>ink(c.P,1,5,'#0e2a1f',.2));L.forEach(c=>{poly(c.P,T[0]);cel(c.P,-c.r*.1,-c.r*.16,T[1],.8)});
  L.forEach((c,j)=>{for(let i=0;i<c.r*.9;i++){const a=rnd(i+j*91+z*7)*TAU,R=Math.sqrt(rnd(i*3+j*17+z))*c.r*.98,x=c.x+R*Math.cos(a),y=c.y+R*Math.sin(a)*.86,l=(c.y-y)/c.r+(c.x-x)/c.r*.5;bel(x,y,.62+.4*rnd(i+5),(rnd(i+j)-.5)*2.4,l>.15?T[2]:l>-.45?T[0]:T[1],'rgba(230,255,200,.18)',z===2&&l>.4?'rgba(10,40,25,.35)':'rgba(8,34,24,.28)')}})}));
// ---- Kailash night
const RID=(y,a,s,n=40)=>{const o=[[-60,1920]];for(let i=0;i<=n;i++)o.push([-60+1200*i/n,y+a*(Math.sin(i*.5+s)+.6*Math.sin(i*1.13+s*2)+.5*(rnd(i+s*10)-.5))]);o.push([1140,1920]);return o};
const night=on(mk(),()=>{g.fillStyle=lg(0,0,0,1920,[0,'#0B1236'],[.35,'#1E2C66'],[.58,'#5A5399'],[.7,'#C9839A'],[.76,'#F3B58C'],[1,'#F3B58C']);g.fillRect(0,0,1080,1920);
  g.fillStyle=rg(TX,1250,620,[0,'rgba(255,214,150,.75)'],[.5,'rgba(255,180,140,.25)'],[1,'rgba(255,180,140,0)']);g.fillRect(0,0,1080,1920);
  const peak=(pts,x0,y0,shade)=>{poly(pts,'#8FA2D6');inside(pts,()=>{g.fillStyle=lg(0,y0,0,1560,[0,'#F6F8FF'],[.45,'#B9C6EC'],[1,'#7E86C0']);g.fillRect(0,0,1080,1920);poly(shade,'#6B7DBE',.75);
    for(let i=0;i<46;i++){const u=(i%23)/22*2-1,y=y0+18+rnd(i+x0)*300,x=x0+u*(y-y0)*.75+(rnd(i)-.5)*20,L=50+rnd(i+4)*110;ink([[x,y],[x+u*L*.35+6,y+L*.4],[x+u*L*.5-4,y+L*.65],[x+u*L*.85,y+L]],1,5,i%2?'#5f70b4':'#ffffff',1,i%2?.5:.75)}})};
  // Kailash: the stepped dome on the left, a sharper neighbour on the right
  peak([[-80,1600],[-40,1330],[20,1230],[48,1130],[84,1085],[104,1030],[150,1000],[204,1012],[236,1060],[262,1090],[290,1180],[350,1270],[420,1380],[520,1600]],150,1000,[[160,995],[210,1010],[262,1085],[300,1190],[430,1390],[520,1600],[260,1600],[215,1400],[230,1250],[190,1130]]);
  peak([[600,1600],[700,1420],[780,1300],[830,1210],[880,1130],[925,1090],[960,1140],[1000,1200],[1060,1260],[1160,1400],[1160,1600]],920,1095,[[925,1085],[1010,1200],[1160,1400],[1160,1600],[960,1600],[930,1420],[965,1290],[915,1180]]);
  poly(RID(1440,26,1),'#6C6FB0');poly(RID(1500,20,3),'#4B5393');
  g.fillStyle=lg(0,1380,0,1580,[0,'rgba(255,220,200,0)'],[.6,'rgba(255,214,200,.55)'],[1,'rgba(255,214,200,0)']);g.fillRect(0,1380,1080,200);
  poly(RID(1575,9,5),'#2F4A6B');g.fillStyle=lg(0,1570,0,1920,[0,'rgba(47,98,98,1)'],[.3,'#1F4A4C'],[1,'#0C1F30']);trace(RID(1585,7,5));g.fill();
  for(let i=0;i<420;i++){const y=1600+Math.pow(rnd(i),1.2)*330,x=rnd(i+77)*1100-10,h=(y-1540)*.12+6;ink([[x,y],[x+(rnd(i+3)-.5)*h*.5,y-h*.6],[x+(rnd(i+3)-.5)*h*1.2,y-h]],1,3,['#2f7a62','#3f9a6c','#184a48'][i%3],1,.8)}});
const rock=S([[60,GY+10],[110,GY-34],[240,GY-46],[420,GY-40],[600,GY-48],[800,GY-42],[960,GY-40],[1030,GY-4],[1015,GY+60],[930,GY+100],[700,GY+116],[480,GY+108],[260,GY+118],[110,GY+84]],true);
const rockC=on(mk(),()=>{g.fillStyle='rgba(5,14,26,.45)';g.beginPath();g.ellipse(545,GY+108,540,44,0,0,TAU);g.fill();poly(rock,'#7F86A8');cel(rock,-8,-52,'#4B5178',.95);cel(rock,4,12,'#C5CBE6',.8);inside(rock,()=>{for(let i=0;i<13;i++){const x=110+i*72+30*rnd(i),y=GY+10+50*rnd(i+4);ink(S([[x,y],[x+20*rnd(i+1),y+22],[x+34*(rnd(i+2)-.3),y+52]]),1,4,'#363b5e',1)}});ink(rock,1,4.5,INK,.3)});
const LV=BR.filter(b=>b.d>=4).map((b,i)=>({x:b.C[b.C.length-1][0],y:b.C[b.C.length-1][1],a:(rnd(i)-.5)*1.6,r:rnd(i+40)}));
function growTree(t){ // pencil outline, trunk, branches, leaves, canopy
  const o=k(t,TW.t0,25.4),al=1-k(t,28.8,29.8);
  if(al>0){ink(TSIDE,o,3,'#8a7a70',.5,al);BR.forEach(b=>{if(b.d<4){const h=(b.P.length-1)>>1,p=k(t,24+b.t0*1.6,24.7+b.t1*1.6);ink(b.P.slice(0,h),p,2.2,'#8a7a70',.5,al);ink(b.P.slice(h,-1).reverse(),p,2.2,'#8a7a70',.5,al)}})}
  const w=k(t,TW.br0,TW.br1);const done=w>=1;
  if(done)g.drawImage(treeWood,0,0);else{const L=BR.filter(b=>w>b.t0).sort((a,b)=>b.d-a.d),Q=1;trunk(k(t,25.3,26.7));L.forEach(b=>limb(b,tubeEnd(b,k(w,b.t0,b.t1))))}
  const lf=k(t,29.2,31.2);if(lf>0)LV.forEach(l=>{const q=e3(k(lf,l.r*.8,l.r*.8+.2));if(q>0)bel(l.x,l.y,.95*q,l.a,'#6FBF4F','rgba(255,255,220,.6)','#24552a')})}
function drawCanopy(t,zs,wind){zs.forEach(z=>{const p=e3(k(t,31+z*.75,32.6+z*.75));if(p<=0)return;g.save();
  if(p<1){g.beginPath();CL.filter(c=>c.z===z).forEach((c,i)=>{const r=c.r*1.12*e3(cl(p*1.7-.7*rnd(i+z*9)));g.moveTo(c.x+r,c.y);g.arc(c.x,c.y,r,0,TAU)});g.clip()}
  const s=wind*Math.sin(t*(.9+z*.18)+z)*(3+z*3);g.transform(1,0,-s/900,1,s,wind*Math.sin(t*1.1+z)*2);g.drawImage(canopy[z],-80,-60);g.restore()})}
const LF=Array.from({length:26},(_,i)=>({x:rnd(i)*1080,s:.7+.6*rnd(i+9),v:120+90*rnd(i+20),p:rnd(i+31)*TAU,d:rnd(i+44),fl:i%3===0}));
function falling(t,front){const t0=36.2;LF.forEach((l,i)=>{if((i%2===0)!==front)return;const q=t-t0-l.d*7;if(q<0)return;const y=560+q*l.v,x=l.x+46*Math.sin(q*1.5+l.p),end=GY+40+rnd(i+70)*200;const yy=Math.min(y,end),st=y>=end,xx=st?l.x+46*Math.sin((end-560)/l.v*1.5+l.p):x,r=st?l.p:q*1.7+l.p;
  if(l.fl){g.save();g.translate(xx,yy);g.rotate(r);g.scale(l.s,l.s);for(let j=0;j<5;j++){g.rotate(TAU/5);g.beginPath();g.ellipse(0,-11,6.5,11,0,0,TAU);g.fillStyle='#FFFDF6';g.fill();g.strokeStyle='rgba(120,100,140,.5)';g.lineWidth=1.2;g.stroke()}g.beginPath();g.arc(0,0,4.5,0,TAU);g.fillStyle='#F2B93B';g.fill();g.restore()}
  else bel(xx,yy,l.s*1.15,r,'#7CCB57','rgba(255,255,220,.6)','#1d4a2a')})}
function text(s,x,y,sz,p,o={}){if(p<=0)return;g.save();g.font=`${sz}px Yatra`;g.textAlign='center';g.textBaseline='middle';const w=g.measureText(s).width+60;g.beginPath();g.rect(x-w/2,y-sz*1.1,w*p,sz*2.2);g.clip();g.globalAlpha*=o.al??1;g.lineJoin='round';if(o.glow){g.shadowColor=o.glow;g.shadowBlur=34}g.strokeStyle=o.sc||INK;g.lineWidth=o.sw||10;g.strokeText(s,x,y);g.shadowBlur=0;g.fillStyle=o.c||'#fff';g.fillText(s,x,y);g.restore()}
// camera over the paper: [time, centre x, centre y (character space), zoom]
const CAM=[[-4,0,-500,1.1],[0,0,-520,1.12],[2.6,0,-500,1.12],[4.6,0,-540,1.14],[6.6,0,-480,1.18],[8.6,0,-570,1.14],[11.6,0,-535,1.1],[13.4,0,-500,1.14],[15.4,0,-560,1.12],[17.4,0,-535,1.1],[18.8,0,-800,2.65],[21.9,0,-806,2.75],[23,0,-535,1.1],[60,0,-535,1.1]];
function cam(t){let i=0;while(CAM[i+1]&&t>CAM[i+1][0])i++;const a=CAM[i],b=CAM[i+1]||a,u=ss(k(t,a[0],b[0]));return[1,2,3].map(j=>j===3?Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),u)):lerp(a[j],b[j],u))}
const SC=.98,CX=560; // seat in the final scene
// step 1: measure. One head (skull to chin) is the unit, everything else is counted in heads
const HU=232,NC='#C2553A';
function naap(T){const f=1-ss(k(T,8.2,9.8));if(f<=0)return;g.save();g.globalAlpha=f;
  const L=(P,a,b,w=2.6,c=NC,al=1)=>ink(S(P),k(T,a,b),w,c,.15,al),lab=(s,x,y,a,z=34,al='left')=>{const p=ss(k(T,a,a+.35));if(!p)return;g.save();g.globalAlpha*=p;g.font=z+'px Yatra';g.textAlign=al;g.textBaseline='middle';g.fillStyle=NC;g.fillText(s,x,y);g.restore()};
  L([[-418,-866],[-418,4]],.1,1.0,3);for(let i=0;i<=30;i++){const y=-866+i*HU/8;if(y<5&&T>.15+i*.03)L([[-418,y],[-418+(i%8?i%4?10:16:26),y]],.1,.2,2.2)}
  [0,1,2,3].forEach(i=>{const a=.35+i*.42;ink(arc(0,-866+HU*(i+.5),78*(i?.94:1),HU/2,-Math.PI/2,TAU*.75),k(T,a,a+.5),i?2:3,NC,.2,i?.38:.95);const y=-866+HU*i;const q=k(T,a,a+.4);g.strokeStyle='rgba(194,85,58,.55)';g.lineWidth=2;g.setLineDash([12,9]);if(q>0){g.beginPath();g.moveTo(-390,y);g.lineTo(-390+q*800,y);g.stroke()}g.setLineDash([]);lab('१२३४'[i],-452,y+HU/2,a+.2,44,'center')});
  const w=(x,y,a,s)=>{L([[-x,y],[x,y]],a,a+.5,3.4);[-1,1].forEach(q=>{L([[q*x,y],[q*(x-20),y-11]],a+.4,a+.55,3.4);L([[q*x,y],[q*(x-20),y+11]],a+.4,a+.55,3.4)});const p=ss(k(T,a+.35,a+.7));if(p){g.save();g.globalAlpha*=p;g.font='38px Yatra';g.textAlign='center';g.textBaseline='middle';g.lineWidth=12;g.lineJoin='round';g.strokeStyle=PAPER;g.strokeText(s,0,y-32);g.fillStyle=NC;g.fillText(s,0,y-32);g.restore()}};
  lab('सिर',104,-750,.7,38);w(235,-548,2.15,'कंधे = २ सिर');w(380,-60,2.8,'घुटने = सवा ३ सिर');g.restore()}
const STEP=[[0,3.9,'१. नाप'],[4.05,7.3,'२. पेंसिल ढाँचा'],[7.45,15.9,'३. पक्की लाइन'],[16.05,21.6,'४. रंग'],[21.8,26.4,'५. चेहरा'],[27.1,37.2,'६. दृश्य']];
function steps(T){STEP.forEach(([a,b,s],i)=>{const p=ss(k(T,a,a+.5)),q=1-ss(k(T,b-.05,b+.25)),y=i===5?1770:150;if(p<=0||q<=0)return;g.save();g.font='74px Yatra';const w=g.measureText(s).width/2;g.restore();text(s,540,y,74,p,{al:q,c:INK,sc:PAPER,sw:6});g.save();g.globalAlpha=q;ink(S([[540-w,y+58],[540,y+64],[540+w,y+56]]),p,6,NC,.7);g.restore()})}
const OFF=4; // seconds given to the measuring step
window.renderFrame=T=>{const t=T-OFF;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;A.t=t;A.life=0;A.open=0;A.glow=0;g.fillStyle=PAPER;g.fillRect(0,0,1080,1920);
  const char=1-ss(k(t,22.9,23.7));
  if(char>0&&t<24){const[x,y,z]=cam(t);A.noTri=false;const draw=()=>{g.save();g.translate(540,980);g.scale(z,z);g.translate(-x,-y);naap(t+OFF);skeleton();mahadev();g.restore()};
    if(char<1){on(buf,()=>{g.fillStyle=PAPER;g.fillRect(0,0,1080,1920);draw()});g.globalAlpha=char;g.drawImage(buf,0,0);g.globalAlpha=1}else draw();
}
  if(t>=23){const N=ss(k(t,33.6,35.4)),alive=ss(k(t,35.6,37)),push=ss(k(t,37,45.5));
    g.save();const z=1+.1*push;g.translate(CX,1180);g.scale(z,z);g.translate(-CX,-1180);
    if(N>0){g.save();g.beginPath();g.arc(TX,1250,N*1500,0,TAU);g.clip();g.drawImage(night,0,0);
      for(let i=0;i<120;i++){const y=rnd(i+3)*1150,a=(.4+.6*rnd(i))*(.6+.4*Math.sin(t*(1+2*rnd(i+8))+i));g.globalAlpha=Math.max(0,a*(1-y/1300));g.fillStyle='#fff';g.beginPath();g.arc(rnd(i+500)*1080,y,1+2*rnd(i+9),0,TAU);g.fill()}g.globalAlpha=1;
      // drifting mist
      for(let i=0;i<4;i++){const x=((i*380+t*14*(1+i*.3))%1600)-260,y=1470+i*26;g.save();g.translate(x,y);g.scale(1,.16);g.fillStyle=rg(0,0,330,[0,'rgba(255,232,226,.5)'],[1,'rgba(255,232,226,0)']);g.fillRect(-330,-330,660,660);g.restore()}g.restore()}
    drawCanopy(t,[0],alive);growTree(t);drawCanopy(t,[1,2],alive);
    if(N>0){g.fillStyle=`rgba(24,28,86,${.2*N})`;g.globalCompositeOperation='multiply';g.fillRect(-100,-100,1280,1000);g.globalCompositeOperation='source-over';}
    const ap=ss(k(t,35.2,36.1));
    if(ap>0){falling(t,false);const br=.5+.5*Math.sin(t*TAU/4.2-1.57),hy=GY-745*SC;A.glow=ss(k(t,42.2,43));
      g.save();g.globalAlpha=ap;g.fillStyle=rg(CX,hy,470,[0,'rgba(255,226,150,.95)'],[.3,`rgba(255,196,104,${.62+.12*br})`],[.62,'rgba(255,170,90,.2)'],[1,'rgba(255,170,90,0)']);g.fillRect(0,hy-480,1080,960);
      g.translate(CX,hy);g.rotate(t*.05);g.lineCap='round';for(let i=0;i<48;i++){g.rotate(TAU/48);g.strokeStyle=`rgba(255,240,190,${i%2?.75:.45})`;g.lineWidth=i%2?4:3;g.beginPath();g.moveTo(0,-232);g.lineTo(0,-(i%2?278:258)-8*br);g.stroke()}g.strokeStyle='rgba(255,240,190,.8)';g.lineWidth=4;g.beginPath();g.arc(0,0,222,0,TAU);g.stroke();g.restore();
      g.save();g.globalAlpha=ap;g.drawImage(rockC,0,0);g.restore();
      A.life=alive;A.wind=1;A.open=.72*ss(k(t,41.4,42.8));const o=A.open;if(o>0){const b=k(t,44.3,44.45)*(1-k(t,44.45,44.62));A.open=o*(1-b)}
      const draw=()=>{g.save();g.translate(CX,GY-12);g.scale(SC,SC);mahadev();g.restore()};
      if(ap<1){on(buf,()=>{g.clearRect(0,0,1080,1920);draw()});g.globalAlpha=ap;g.drawImage(buf,0,0);g.globalAlpha=1}else draw();
      falling(t,true);
      for(let i=0;i<30;i++){const q=(t*(.05+.05*rnd(i))+rnd(i+11))%1,x=rnd(i+60)*1080+30*Math.sin(t+i),y=1800-q*1100;g.globalAlpha=alive*Math.sin(q*Math.PI)*.9;g.fillStyle=rg(x,y,11,[0,'#FFF3B0'],[.3,'rgba(255,214,110,.7)'],[1,'rgba(255,214,110,0)']);g.fillRect(x-11,y-11,22,22)}g.globalAlpha=1}
    g.restore();
    if(N>0){g.globalAlpha=N;g.fillStyle=rg(540,1000,1250,[0,'rgba(6,8,30,0)'],[.6,'rgba(6,8,30,0)'],[1,'rgba(6,8,30,.6)']);g.fillRect(0,0,1080,1920);g.globalAlpha=1}
    const fl=Math.pow(1-Math.abs(cl((t-35.5)/.55,-1,1)),1.5);if(fl>0){g.fillStyle=`rgba(255,246,214,${fl*.85})`;g.fillRect(0,0,1080,1920)}
    text('ॐ नमः शिवाय',540,250,118,ss(k(t,38,39.8)),{c:'#FFE9B0',sc:'#3a1630',sw:12,glow:'rgba(255,190,90,.9)'});
    const e=ss(k(t,DUR-.5,DUR));if(e>0){g.fillStyle=`rgba(8,8,24,${e})`;g.fillRect(0,0,1080,1920)}}
  steps(T);
};
const buf=mk();
window.exportPNG=(t=22.6,open=0)=>{const c=mk(1400,1700);A={...A,t,life:0,open,glow:0,noTri:false};on(c,()=>{g.translate(700,1590);g.scale(1.36,1.36);mahadev()});return c.toDataURL('image/png')};
document.fonts.load('100px Yatra','ॐ नमः शिवाय = १.').then(()=>window.READY=true);
