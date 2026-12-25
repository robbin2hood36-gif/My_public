// KRISHNA, original design: war-ready Shyam in lotus kavach, mor-mukut and pitambar.
// Units: chin = (0,0), y goes down, one head = 400, feet about y 2480. Rigid parts are painted once as sprites, then posed.
const MT={skin:{t:'#CFA093',b:'#8C6C92',s:'#41264A',l:'#F6C09A',r:'#FFDDB4'},gold:{t:'#F3AA3C',b:'#B9661E',s:'#5A2015',l:'#FFE79A',r:'#FFF3C4'},goldD:{t:'#C87A26',b:'#8A4517',s:'#43150F',l:'#F3BE62',r:'#FFE2A0'},
 cloth:{t:'#EDBE45',b:'#B97F24',s:'#6A3218',l:'#FFF0A8',r:'#FFF3C0'},red:{t:'#BE2C34',b:'#741527',s:'#360A1C',l:'#F58A68',r:'#FFC09A'},hair:{t:'#2C1C2E',b:'#1A1020',s:'#0C0712',l:'#8A5648',r:'#C98A62'}};
const RES=1.5,SPR={};
function sprite(name,x0,y0,x1,y1,f,res=RES){const c=mk(Math.ceil((x1-x0)*res),Math.ceil((y1-y0)*res));PX=res;on(c,()=>{g.scale(res,res);g.translate(-x0,-y0);f()});SPR[name]={c:rough(c),x:x0,y:y0,w:x1-x0,h:y1-y0}}
const put=(n,al)=>{const s=SPR[n];if(al!=null){g.save();g.globalAlpha*=al}g.drawImage(s.c,s.x,s.y,s.w,s.h);if(al!=null)g.restore()};
const two=f=>[1,-1].forEach(f);
const mm=(s,P)=>s>0?P:mir(P);
// embossed gold line and gems
const emb=(P,w=9)=>{ink(P,1,w+5,'#4a1a10',.35);ink(P,1,w,'#F2B24A',.35);ink(P.map(p=>[p[0]-1.5,p[1]-2]),1,w*.35,'#FFF0B4',.6,.9)};
const gem=(x,y,r,c='#C8202E',l='#FF9C86')=>{g.fillStyle='#3d130d';g.beginPath();g.arc(x,y,r+4.5,0,TAU);g.fill();g.fillStyle='#F4B84E';g.beginPath();g.arc(x,y,r+2.5,0,TAU);g.fill();g.fillStyle=rg(x-r*.3,y-r*.4,r*1.5,[0,l],[.45,c],[1,'#2a0710']);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(x-r*.35,y-r*.42,r*.26,r*.18,-.6,0,TAU);g.fill()};
const pearl=(x,y,r)=>gem(x,y,r,'#E9DCD2','#FFFFFF');
const petal=(x,y,a,L,w)=>{const c=Math.cos(a),s=Math.sin(a),f=([u,v])=>[x+u*c-v*s,y+u*s+v*c];return S([[0,0,1],[L*.35,w*.5],[L*.72,w*.38],[L,0,1],[L*.72,-w*.38],[L*.35,-w*.5]].map(f),true)};
const lotus=(x,y,r,M=MT.gold)=>{[[-2.75,.8],[-.39,.8],[-2.3,.95],[-.84,.95],[-1.57,1.12]].forEach(([a,q])=>paint(petal(x,y,a,r*q,r*.62),M,{k:.3,n:6,w:4}));};

// ===== HEAD =====
// look: jaw = extra jaw width, eye = eye size, lips = fuller lips, fold = lines under the eyes, curls = curly locks, mor = feathers (3 or 1)
let LOOK={jaw:0,eye:1.08,lips:.6,fold:.25,curls:0,mor:3};
const faceShape=j=>{const R=[[27,2,1],[57,-23],[89,-51],[113,-76],[124,-93],[130,-116],[138,-180],[143,-250],[138,-330],[108,-402]].map((p,i)=>[p[0]+j*[.5,.9,1.05,1.05,1,.85,.45,.15,0,0][i],p[1],p[2]]);return S([[0,4],...R,[0,-416],...mir(R).reverse()],true)};
const hatch=(a,b,n,dx,dy,w=2.4,al=.4)=>{for(let i=0;i<n;i++){const u=i/(n-1||1),x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u),q=.6+.5*rnd(i*3+a[0]);ink(S([[x,y],[x+dx*q*.5+2,y+dy*q*.5],[x+dx*q,y+dy*q]]),1,w,'#43264e',1,al)}};
const earS=s=>{const E=S(mm(s,[[134,-252],[158,-264],[173,-244],[168,-202],[154,-160],[140,-150]]),true);paint(E,MT.skin,{k:.5,n:8,w:6});ink(S(mm(s,[[146,-240],[160,-238],[157,-206],[148,-184]])),1,4,'#43264e',.8);ink(S(mm(s,[[150,-222],[142,-206],[148,-192]])),1,3,'#43264e',.8)};
const faceName=j=>{const n=j?'face'+j:'face';if(!SPR[n]){const o=g,x=PX;makeFace(n,j);g=o;PX=x}return n};
const makeFace=(name,j)=>sprite(name,-200,-440,200,40,()=>{two(earS);HA=.14;
  paint(faceShape(j),{...MT.skin,t:'#E4B08E',b:'#866894'},{n:90,da:.07,w:9,fx:()=>{
    g.fillStyle=lg(0,-400,0,0,[0,'rgba(255,205,150,.55)'],[.4,'rgba(230,150,130,.25)'],[1,'rgba(90,70,150,.25)']);g.fillRect(-200,-420,400,440);
    blob(S([[-150,-430],[150,-430],[150,-340],[96,-352],[40,-364],[0,-352],[-40,-364],[-96,-352],[-150,-340]],true),11,'#4a2440',.75);
    two(s=>{const m=P=>S(mm(s,P),true);
      blob(m([[154,-190],[126,-170],[112,-138],[80,-94],[48,-50],[32,-8],[70,-8],[136,-82],[156,-130]]),9,'#3b2458',s<0?.7:.48); // plane under the cheekbone
      blob(m([[150,-330],[132,-300],[126,-250],[132,-200],[150,-190]]),9,'#4a2a52',.5);                                         // temple
      blob(m([[22,-240],[60,-250],[118,-240],[126,-214],[74,-222],[34,-206],[17,-168],[13,-215]]),8,'#4a2850',.62);            // eye socket
      blob(m([[52,-186],[96,-182],[122,-172],[104,-160],[66,-164]]),7,'#FFD2A6',.5);                                            // cheekbone light
      blob(arc(s*92,-150,30,12,0,TAU,-.35*s),10,'#D0605C',.3);
      hatch([s*128,-150],[s*92,-92],7,-s*21,25,2.4,.36);hatch([s*120,-80],[s*70,-32],6,-s*16,-19,2.2,.28)});
    blob(S([[-16,-206],[-8,-160],[-24,-122],[-8,-112],[-4,-170]],true),5,'#4a2850',.55);blob(S([[2,-262],[9,-214],[13,-142],[3,-130],[-4,-206]],true),4.5,'#FFE0BA',.62);
    blob(S([[-20,-114],[0,-106],[20,-114],[10,-96],[-10,-96]],true),6,'#43264e',.5);blob(S([[-26,-62],[0,-54],[26,-62],[0,-44]],true),6,'#43264e',.55);blob(arc(4,-24,18,9),6,'#F0B99C',.4);blob(arc(34,-318,56,20),15,'#FFE2B4',.55);
  }});
  ink(S([[-24,-7],[0,-1],[24,-7]]),1,3,'#43264e',1,.5);
  ink(S([[-22,-129],[-15,-122],[-8,-127]]),1,5.5,INK,.75);ink(S([[22,-129],[15,-122],[8,-127]]),1,5.5,INK,.75);ink(S([[-27,-136],[-29,-128],[-24,-122]]),1,3,INK,1,.7);ink(S([[27,-136],[29,-128],[24,-122]]),1,3,INK,1,.7);ink(S([[-9,-206],[-11,-172],[-14,-146]]),1,3,'#43264e',1,.45);
  HA=1
});
makeFace('face',0);
sprite('neck',-210,-120,210,230,()=>{const R=[[72,-110],[73,-40],[78,30],[104,74],[176,116],[200,220]];paint(S([...R,...mir(R).reverse()],true),MT.skin,{n:40,w:7,fx:()=>{blob(S([[-120,-120],[120,-120],[86,-20],[40,34],[0,54],[-42,36],[-90,-10]],true),8,'#2c1a48',.88);two(s=>{blob(S(mm(s,[[60,-30],[72,20],[20,120],[8,118],[42,40]]),true),6,'#FFC9A2',.28)})}});
  two(s=>{ink(S(mm(s,[[64,-50],[52,30],[14,116]])),1,6,'#3a1d42',.9);ink(S(mm(s,[[50,-20],[36,48],[10,104]])),1,3,'#3a1d42',1,.7);ink(S(mm(s,[[18,130],[74,112],[160,132]])),1,6,'#3a1d42',.9);hatch([s*60,-60],[s*44,30],6,-s*14,20,2.4,.45)})});
function drawFace(o){ // live: eyes, brows, mouth, tilak
  const K=o.look||LOOK,T=o.turn||0,dx=T*17;g.save();g.translate(dx,(o.nod||0)*8);
  g.save();g.translate(0,-20);
  two(s=>{const m=P=>mm(s,P),E=cl(s>0?o.eyeR:o.eyeL,0,1.15),c=(a,b)=>lerp(b,a,E),h=o.happy||0; // closed lid y
    g.save();g.translate(s*76,-192);g.scale(K.eye,1+(K.eye-1)*1.25);g.translate(-s*76,192);
    const up=[[31,-183],[50,c(-202,-180+h*-14)],[77,c(-210,-177-h*24)],[102,c(-208,-180-h*20)],[122,c(-201,-190)]],lo=[[31,-183],[50,-176],[76,-173],[101,-180],[122,c(-201,-190)]];
    const U=S(m(up),false,2),Lw=S(m(E<.12?up:lo),false,2);
    if(E>.06){const W=[...U,...Lw.slice().reverse()];g.save();trace(W);g.clip();g.fillStyle='#EFE4E2';g.fillRect(-130,-240,260,90);
      const ix=s*71+(o.lx||0)*13,iy=-193+(o.ly||0)*9,G=o.glow||0;g.fillStyle='#150b24';g.beginPath();g.ellipse(ix,iy,21,23,0,0,TAU);g.fill();
      g.fillStyle=lg(0,iy-24,0,iy+24,[0,'#1d1c5c'],[.45,'#3f55c8'],[1,G>.3?'#FFD27A':'#8FC3FF']);g.beginPath();g.ellipse(ix,iy,18,20,0,0,TAU);g.fill();
      for(let i=0;i<22;i++){const a=i/22*TAU;g.strokeStyle=i%2?'rgba(190,220,255,.4)':'rgba(12,8,50,.45)';g.lineWidth=1.6;g.beginPath();g.moveTo(ix+10*Math.cos(a),iy+11*Math.sin(a));g.lineTo(ix+18*Math.cos(a),iy+21*Math.sin(a));g.stroke()}
      if(G){g.fillStyle=rg(ix,iy,22,[0,`rgba(255,236,170,${G})`],[1,`rgba(255,150,40,${.35*G})`]);g.beginPath();g.ellipse(ix,iy,18,20,0,0,TAU);g.fill()}
      g.fillStyle='#0b0616';g.beginPath();g.ellipse(ix,iy,7.5,9,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(ix+6,iy-8,4.6,5.2,0,0,TAU);g.fill();g.globalAlpha=.75;g.beginPath();g.arc(ix-7,iy+8,K.eye>1.03?3.6:2.4,0,TAU);g.fill();if(K.eye>1.03){g.globalAlpha=.4;g.fillStyle='#BFE0FF';g.beginPath();g.ellipse(ix,iy+11,11,6,0,0,TAU);g.fill()}g.globalAlpha=1;
      g.fillStyle=lg(0,-222,0,-190,[0,'rgba(40,20,70,.75)'],[1,'rgba(40,20,70,0)']);g.fillRect(-130,-230,260,46);g.restore();ink(Lw,1,3,'#30173a',.9);}
    ink(U,1,10,'#160a16',.55);ink(U.map(p=>[p[0],p[1]-2]),1,5,'#160a16',.8);
    const w0=up[4];ink(S(m([[w0[0]-14,w0[1]-(E>.5?7:-6)],[w0[0]+3,w0[1]-3],[w0[0]+9,w0[1]-7]]),false,2),1,5.5,'#160a16',1);if(K.eye>1.03)[[.62,8],[.76,10],[.9,11]].forEach(([u,l])=>{const q=U[Math.floor(u*(U.length-1))];ink([[q[0],q[1]-2],[q[0]+s*l*.4,q[1]-l*.7*(E>.12?1:-1)],[q[0]+s*l,q[1]-l*(E>.12?1:-1)]],1,3.4,'#160a16',.9)});
    
    ink(S(m([[44,c(-213,-202)],[74,c(-222,-206)],[108,c(-217,-204)]]),false,2),1,3,'#3a1f40',1,.8);
    // tired-warrior folds under the eye
    if(K.fold)ink(S(m([[40,-168],[64,-162],[90,-165]]),false,2),1,2.6,'#43264e',1,.6*K.fold);g.restore();
    // brow
    const bi=o.browIn||0,bo=o.browOut||0,B=[[19,-227-bi*15],[56,-236-bi*8-bo*4],[98,-243-bo*13],[139,-229-bo*10]];poly(tube(S(m(B),false,3),u=>(u<.12?lerp(7,17,u/.12):lerp(17,3,Math.pow((u-.12)/.88,1.3)))),'#1a0e1a');ink(S(m(B.map(p=>[p[0],p[1]-3])),false,3),1,2,'#7a4a40',1,.7);
    if(bi<-.35){ink(S(m([[8,-214],[11,-232],[7,-248]]),false,2),1,3.2,'#3a1f40',1,-bi*.9)}
  });
  g.restore();
  g.save();g.translate(0,-22);
  // mouth: open 0..1, smile -1..1, wide, teeth
  const op=o.open||0,sm=o.smile||0,w=34*(1+(o.wide||0)*.4)-op*5*(sm<=0?1:0),cy=-60,ky=cy-sm*9,mid=cy+sm*3.5;
  const top=[[-w,ky],[-w*.45,mid-3-op*4],[0,mid-1-op*3],[w*.45,mid-3-op*4],[w,ky]],bot=[[-w,ky],[-w*.6,mid+op*21],[0,mid+op*29],[w*.6,mid+op*21],[w,ky]];
  poly(S([[-w*.62,mid-3-op*3],[-10,mid-11-op*4],[0,mid-8-op*4],[10,mid-11-op*4],[w*.62,mid-3-op*3],[0,mid-1-op*3]],true,2),'#8d5a86',.55);if(K.lips){poly(S([[-w*.8,ky-1],[-w*.4,mid-7-op*3],[-9,mid-12-op*4],[0,mid-9-op*4],[9,mid-12-op*4],[w*.4,mid-7-op*3],[w*.8,ky-1],[0,mid-op*3]],true,2),'#B0566E',.6*K.lips);poly(S([[-w*.66,mid+op*20+1],[0,mid+op*29],[w*.66,mid+op*20+1],[w*.4,mid+op*29+11],[0,mid+op*29+15],[-w*.4,mid+op*29+11]],true,2),'#C4667A',.6*K.lips);poly(arc(3,mid+op*29+7,w*.24,2.6),'#FFD8CC',.55*K.lips)}
  poly(S([[-w*.55,mid+op*22+2],[0,mid+op*29+1],[w*.55,mid+op*22+2],[w*.34,mid+op*29+10],[0,mid+op*29+13],[-w*.34,mid+op*29+10]],true,2),'#a8688c',.6);
  if(op>.04){const M=[...S(top,false,2),...S(bot,false,2).reverse()];g.save();trace(M);g.clip();g.fillStyle='#3a0b1c';g.fillRect(-60,-100,120,90);g.fillStyle='#A83A48';g.beginPath();g.ellipse(0,mid+op*34,w*.62,op*15,0,0,TAU);g.fill();
    if(o.teeth!==0){g.fillStyle='#F6EDE6';g.beginPath();g.moveTo(-w,ky-6);g.lineTo(w,ky-6);g.quadraticCurveTo(0,2*(mid+(o.teeth>1?op*30:5+op*8))-ky+6,-w,ky-6);g.fill();if(o.teeth>1){g.strokeStyle='rgba(60,20,40,.55)';g.lineWidth=2;for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(i*8,mid-9);g.lineTo(i*8,mid+op*28);g.stroke()}g.beginPath();g.moveTo(-w,mid+op*11);g.lineTo(w,mid+op*11);g.stroke()}}g.restore();ink(S(bot,false,2),1,3.4,INK,.8)}
  ink(S(top,false,2),1,5,'#2a0e1c',.75);two(s=>ink(S([[s*(w+1),ky-4],[s*(w+4),ky],[s*(w+2),ky+4]],false,1.5),1,3,'#2a0e1c',1,.8));ink(S([[-12,-34],[0,-31],[12,-34]]),1,3,'#3a1f40',1,.5*(1-op));
  g.restore();g.save();g.translate(0,-24);
  // glowing tilak: vaishnav U with a tulsi leaf
  const gl=.7+.3*Math.sin((o.t||0)*2.2),U=S([[-15,-322],[-15,-280],[-10,-262],[0,-255],[10,-262],[15,-280],[15,-322]],false,2);
  g.save();g.shadowColor='#FFC24A';g.shadowBlur=(16+16*(o.glow||0))*gl*(o.z||1);ink(U,1,7.5,'#FFF1BE',.25);poly(petal(0,-254,Math.PI/2,30,13),'#FFE08A');g.shadowBlur=0;g.restore();poly(petal(0,-318,Math.PI/2,42,11),'#D8342C');
  g.restore();g.restore()}
// ===== HAIR =====
let LAG=[0,0]; // follow-through: how far hair, cloth and garland trail behind the body, in units
const lockP=(P,t,ph,amt=1)=>{const n=P.length;return P.map((p,i)=>{const u=i/(n-1),q=u*u*amt;return[p[0]+q*(26*Math.sin(t*1.7-u*2.6+ph)+12*Math.sin(t*3.1-u*4+ph*2))+u*u*LAG[0],p[1]+q*7*Math.sin(t*2.1+ph)+u*u*LAG[1]*.8]})};
function lock(P,w,t,ph,o={}){const C=S(lockP(P,t,ph,o.amt),false,7),wd=u=>w*Math.pow(Math.sin(Math.PI*(.22+.775*u)),.85)*(1-.2*u),T=tube(C,wd),n=C.length,A=C[0],Z=C[n-1];
  g.save();trace(T);g.clip();g.fillStyle=lg(A[0],A[1],Z[0],Z[1],[0,'#150B13'],[.45,'#2A1820'],[.78,'#5A3428'],[1,'#8E5634']);const[x0,y0,x1,y1]=box(T);g.fillRect(x0,y0,x1-x0,y1-y0);
  const at=(f,a,b)=>{const L=[];for(let i=Math.floor(a*n);i<b*n&&i<n;i++){const p=T[i],q=T[2*n-1-i];if(p&&q)L.push([lerp(p[0],q[0],f),lerp(p[1],q[1],f)])}return L};
  for(let j=0;j<11;j++){const f=.08+.84*rnd(j*3+ph*5),a=.45*rnd(j*7+ph),L=at(f,a,a+.35+.3*rnd(j+ph));if(L.length>3)ink(L,1,2+w*.05*rnd(j*9),j%3===0?'#A86A3E':'#0C060B',1,j%3===0?.5:.75)}
  const hl=at(.16,.1,.95);if(hl.length>3)ink(hl,1,w*.09,'#C98348',1,.45);g.restore();ink(T,1,o.w||5,'#140810',.6)}
// one swept volume of hair: dark at the root, lit at the outer curve
function chunk(P,r,e,sd,n=34){g.save();trace(P);g.clip();const[x0,y0,x1,y1]=box(P);g.fillStyle=lg(r[0],r[1],e[0],e[1],[0,'#120910'],[.42,'#2A1820'],[.72,'#6B4030'],[1,'#A9683E']);g.fillRect(x0,y0,x1-x0,y1-y0);
  const nx=-(e[1]-r[1]),ny=e[0]-r[0],d=Math.hypot(nx,ny);for(let i=0;i<n;i++){const v=(rnd(i*3+sd)-.5)*1.5,a=.5*rnd(i*5+sd),b=a+.3+.5*rnd(i*7+sd),q=u=>[lerp(r[0],e[0],u)+nx/d*v*lerp(26,72,u)+nx/d*9*Math.sin(u*3),lerp(r[1],e[1],u)+ny/d*v*lerp(26,72,u)+ny/d*9*Math.sin(u*3)];ink([q(a),q((a+b)/2),q(b)],1,2+3*rnd(i+sd),a>.28&&i%2?'#D08A50':'#0D060B',1,a>.28&&i%2?.42:.7)}
  g.restore();soft(P,5,8,7,'#080308',.7);sketch(P,8,sd,'#140810')}
const HAIRR=[[[[0,-366,1],[-3,-420],[4,-470],[46,-494],[96,-482],[86,-430],[62,-396],[46,-376,1]],[18,-372],[52,-490]],
 [[[42,-380,1],[62,-426],[92,-484],[140,-462],[172,-414],[146,-382],[114,-360],[86,-360,1]],[64,-370],[146,-448]],
 [[[82,-364,1],[116,-388],[168,-420],[194,-368],[202,-306],[170,-296],[138,-298],[116,-322,1]],[98,-342],[196,-366]],
 [[[110,-332,1],[146,-340],[200,-316],[210,-256],[204,-196],[186,-146],[162,-104,1],[154,-150],[146,-204],[134,-272,1]],[130,-316],[196,-170]]];
sprite('hair',-240,-640,240,-130,()=>{
  chunk(S([[-62,-476],[-84,-530],[-52,-590],[4,-612],[58,-588],[84,-528],[60,-476]],true),[0,-470],[10,-606],3,40);ink(S([[-30,-484],[-20,-540],[8,-600]]),1,5,'#0D060B',.9);ink(S([[24,-484],[34,-540],[50,-580]]),1,5,'#0D060B',.9);
  two(s=>HAIRR.slice().reverse().forEach(([P,r,e],i)=>chunk(S(mm(s,P),true),[s*r[0],r[1]],[s*e[0],e[1]],i*4+(s>0?1:9))));
  two(s=>{blob(S(mm(s,[[0,-382],[60,-376],[112,-344],[140,-276],[128,-270],[100,-330],[56,-358],[0,-364]]),true),5,'#2a1018',.6);for(let i=0;i<26;i++){const u=(i+.6*rnd(i*7+s))/26,x=lerp(2,134,Math.pow(u,.85)),y=lerp(-372,-272,Math.pow(u,2.3)),L=6+20*Math.pow(rnd(i*5+s+3),2),a=lerp(.1,.9,u);ink(S(mm(s,[[x+10,y-20],[x+3,y-4],[x-L*.5*a,y+L*.9]])),1,2+2.6*rnd(i*3),'#1c0c14',1,.9)}});
  paint(S([[-66,-492,1],[0,-478],[66,-492,1],[64,-468,1],[0,-454],[-64,-468,1]],true),MT.gold,{k:.3,n:6,w:5});gem(0,-467,8)});
const LOCKS_BACK=[[[0,-260],[-20,-80],[10,60],[-10,170]],[[-80,-260],[-104,-80],[-90,70],[-140,170],[-222,190]],[[80,-260],[104,-80],[92,70],[146,164],[230,176]],[[-140,-250],[-172,-110],[-158,40],[-206,130],[-300,120]],[[140,-250],[172,-110],[160,40],[212,122],[306,104]]];
const LOCKS_FRONT=[[[172,-250],[196,-160],[184,-70],[188,10],[232,62],[304,34]],[[-172,-250],[-196,-160],[-184,-70],[-190,14],[-238,70],[-312,42]],[[182,-220],[212,-140],[206,-60],[238,0],[300,-30]],[[-182,-220],[-212,-140],[-206,-56],[-240,6],[-304,-20]]];
const BANGS=[[[-16,-380],[-58,-372],[-96,-330],[-108,-268],[-98,-214]],[[-10,-376],[-34,-350],[-48,-306],[-40,-262]]];
const CURLS=[[[[26,-380],[74,-372],[118,-336],[136,-290],[126,-262],[108,-268],[114,-286]],24],[[[-54,-376],[-104,-346],[-134,-298],[-134,-262],[-114,-256],[-108,-274],[-120,-284]],22],[[[146,-300],[158,-250],[144,-206],[150,-170],[170,-166],[172,-186],[160,-190]],22],[[[-146,-300],[-158,-250],[-144,-206],[-150,-170],[-170,-166],[-172,-186],[-160,-190]],22]];
// ===== MOR-MUKUT =====
sprite('feather',-95,-330,95,20,()=>{ // one peacock feather, stem at 0,0, pointing up
  for(let i=0;i<150;i++){const u=i/149,y=-60-u*215,sd=i%2?1:-1,w=(28+62*Math.sin(Math.PI*Math.min(1,u*.8+.12)))*(.8+.3*rnd(i));ink(S([[0,y+14],[sd*w*.55,y-12],[sd*w,y-34-20*rnd(i+7)]],false,4),1,5,['#2E6B34','#6FA23A','#1E4F38','#B08A35'][i%4],1,.9)}
  ink([[0,18],[1,-60],[0,-150]],1,7,'#7A5A2A',.3);[[52,64,'#7A4A1C'],[44,55,'#C8923A'],[36,46,'#2F8C7C'],[27,35,'#1C62B4'],[16,22,'#141B52']].forEach(([a,b,c],i)=>{poly(arc(0,-196+i*2.4,a,b),c);});g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-13,-214,6,10,.5,0,TAU);g.fill();ink(arc(0,-196,52,64),1,3,'#2a1408',.3)},2);
sprite('mukut',-220,-600,220,-280,()=>{const A=[[-196,-338],[-150,-398],[-80,-432],[0,-442],[80,-432],[150,-398],[196,-338]],b=A.map((p,i)=>[p[0]*.985,p[1]+[30,32,32,32,32,32,30][i]]);
  two(s=>{[[46,-440,-1.35,58,34],[92,-424,-1.12,46,28],[134,-402,-.92,36,24]].forEach(([x,y,a,L,w],i)=>paint(petal(s*x,y+6,s>0?a:-Math.PI-a,L,w),MT.goldD,{k:.35,n:5,w:5}))});
  paint(S([[...A[0],1],...A.slice(1,6),[...A[6],1],[...b[6],1],...b.slice(1,6).reverse(),[...b[0],1]],true),MT.gold,{k:.5,n:20,w:7});emb(S(A.map(p=>[p[0]*.97,p[1]+8])),4);
  two(s=>{gem(s*70,-416,6);gem(s*112,-400,5,'#1f8a5c','#B0FFD0');gem(s*150,-376,5)});
  paint(S([[-44,-408],[-30,-470],[0,-528,1],[30,-470],[44,-408],[0,-384]],true),MT.gold,{k:.5,n:12,w:7});lotus(0,-404,50);gem(0,-420,13,'#1F56C4','#9FD0FF');paint(petal(0,-398,Math.PI/2,36,22),MT.gold,{k:.25,n:4,w:4});pearl(0,-356,6)});
sprite('kundal',-40,-10,40,110,()=>{emb(arc(0,12,10,12),5);paint(S([[0,22,1],[26,44],[30,70],[0,98,1],[-30,70],[-26,44]],true),MT.gold,{k:.35,n:8,w:5});gem(0,60,11,'#1F56C4','#9FD0FF');pearl(0,102,5)});
// ===== TORSO =====
const KAV=(()=>{const R=[[60,226],[122,176],[158,118],[232,130],[262,190],[250,290],[238,380],[214,470],[196,540],[110,572]];return S([[0,244],...R.slice(0,2),[158,118,1],[232,130,1],...R.slice(4,8),[196,540,1],[110,572],[0,632,1],[-110,572],[-196,540,1],...mir(R.slice(4,8)).reverse(),[-232,130,1],[-158,118,1],...mir(R.slice(0,2)).reverse()],true)})();
// ===== BODY: lean manga-hero anatomy. One arm = one continuous picture, so the elbow has no seam. =====
const SK={s:'#3E2550',l:'#FFCBA2',i:'#3a1c40'};
function torsoSkin(){const R=[[90,76],[176,94],[250,109],[286,160],[287,240],[270,340],[256,410],[222,520],[186,620],[170,700],[172,780],[186,850]];
  paint(S([...R,...mir(R).reverse()],true),MT.skin,{n:90,w:8,fx:()=>{
    two(s=>{const m=P=>S(mm(s,P),true),B=(x,y,a,b,r=0)=>arc(s*x,y,a,b,0,TAU,s*r);
      blob(m([[4,398],[70,424],[150,414],[212,362],[244,292],[262,350],[214,440],[150,474],[70,470],[4,440]]),9,SK.s,.68);   // under the chest
      blob(m([[24,226],[100,200],[186,214],[212,286],[180,360],[110,396],[34,384],[16,320]]),13,SK.l,.52);blob(B(96,262,58,26,-.15),9,'#FFE2BE',.34);
      blob(m([[262,330],[232,420],[196,560],[168,700],[150,850],[230,850],[290,560],[300,330]]),13,SK.s,.62);               // side of the body
      blob(m([[88,470],[116,500],[112,640],[98,760],[80,850],[104,850],[128,720],[136,560],[120,470]]),7,SK.s,.55);           // edge of the abs
      [[500,38,36],[590,37,37],[684,35,40]].forEach(([y,a,b],i)=>{blob(B(44,y+b*.95,a,b*.36),5.5,SK.s,.78);blob(B(10,y,8,b),5,SK.s,.5);blob(B(43,y-3,a*.78,b*.62,-.08),6,SK.l,.66);blob(B(38,y-13,a*.42,b*.22,-.1),3.5,'#FFE6C6',.5)});
      blob(m([[14,776],[62,772],[70,800],[50,850],[14,860]]),8,SK.l,.36);
      [[446,196,30],[494,184,28],[542,172,25]].forEach(([y,x,a])=>{blob(B(x,y,a,13,-.55),5,SK.l,.5);blob(B(x-4,y+22,a,9,-.55),5,SK.s,.6)});                                        // ribs muscle fingers
      blob(B(146,640,19,52,.12),8,SK.l,.36);blob(m([[182,756],[140,786],[100,836],[84,870],[112,870],[150,820],[190,790]]),6,SK.s,.62)});
    blob(S([[-9,214],[9,214],[8,410],[-8,410]],true),6,SK.s,.6)}});
  ink(S([[0,232],[2,320],[0,402]]),1,4.5,SK.i,1,.7);ink(S([[0,440],[3,560],[0,700],[1,764]]),1,5,SK.i,1,.85);ink(S([[1,786],[0,850]]),1,4,SK.i,1,.6);
  two(s=>{const L=(P,w,a=.85)=>ink(S(mm(s,P)),1,w,SK.i,.95,a);
    L([[8,402],[66,428],[146,418],[208,366],[240,296]],6.5,.95);L([[236,304],[222,240],[196,190]],4,.6);
    [[536,78],[627,76],[724,70]].forEach(([y,x])=>L([[7,y-6],[x*.5,y+3],[x,y-10]],4.8,.85));
    L([[84,466],[100,530],[98,620],[92,720],[74,850]],4.6,.75);L([[228,436],[196,452],[172,482]],4.2);L([[214,486],[184,500],[162,528]],4.2);L([[200,536],[174,548],[154,574]],4);L([[178,610],[150,660],[130,716]],3.6,.6);L([[180,764],[134,802],[96,860]],5,.8);
    hatch([s*236,350],[s*188,560],10,-s*22,22,2.6,.42);hatch([s*170,424],[s*70,434],8,-s*8,22,2.4,.36);hatch([s*176,650],[s*160,760],6,-s*16,16,2.2,.34)});
  ink(arc(0,775,5.5,10),1,5.5,'#2a1238',.4)}
const ARMC=new Map(),ARML={v:[410,350],k:[330,296]};
// A = [shoulder, elbow, wrist] angles, sc = foreshortening of the two bones; frame: shoulder at 0,0, outward = +x
function armPic(kind,A,sc=[1,1]){const key=kind+A.map(x=>x.toFixed(3))+sc.map(x=>x.toFixed(3));let r=ARMC.get(key);if(r)return r;
  const[LU,LF]=ARML[kind],u=LU*sc[0],f=LF*sc[1],t0=A[0],t1=A[0]+A[1],d=t=>[Math.sin(t),Math.cos(t)],n=t=>[Math.cos(t),-Math.sin(t)],D0=d(t0),N0=n(t0),D1=d(t1),N1=n(t1),E=[D0[0]*u,D0[1]*u],W=[E[0]+D1[0]*f,E[1]+D1[1]*f];
  const pu=([a,v,c])=>[D0[0]*v*u+N0[0]*a,D0[1]*v*u+N0[1]*a,c],pf=([a,v,c])=>[E[0]+D1[0]*v*f+N1[0]*a,E[1]+D1[1]*v*f+N1[1]*a,c],be=((A[1]+Math.PI)%TAU+TAU)%TAU-Math.PI,sg=be>=0?1:-1,big=Math.abs(be)>1;
  const c=u<LU*.8?.8:1,Uo=[[14,-80/u],[52,-68/u],[82,-34/u],[96,12/u],[97,.15],[88,.28],[73,.40],[76,.54],[77,.68],[67,.85],[57,1]],Ui=[[-72,.14],[-70,.27],[-77,.42],[-80,.56],[-72,.72],[-59,.88],[-56,1]],Fo=[[57,0],[73,.09],[83,.22],[78,.38],[60,.60],[43,.80],[36,.94],[35,1.03]],Fi=[[-56,0],[-66,.10],[-73,.22],[-68,.38],[-51,.60],[-38,.80],[-33,.94],[-32,1.03]];
  const ext=(P,v)=>[...P,[P[P.length-1][0],v]],U=S([...Uo.map(pu),...[[40,1+38/u],[0,1+56/u],[-40,1+38/u]].map(pu),...Ui.slice().reverse().map(pu),pu([-84,-.02]),pu([-50,-60/u])],true),UX=S([...ext(Uo,1.6).map(pu),...ext(Ui,1.6).reverse().map(pu),pu([-300,-.2]),pu([-60,-80/u])],true);
  const F=S([...Fo.map(pf),...Fi.slice().reverse().map(pf),...[[-40,-40/f],[0,-56/f],[40,-40/f]].map(pf)],true),FX=S([...[[57,-.7]].concat(Fo).map(pf),...[[-56,-.7]].concat(Fi).reverse().map(pf)],true);
  const[x0,y0,x1,y1]=box([...U,...F]),X=x0-70,Y=y0-70,w=x1-x0+140,h=y1-y0+140,RS=1.5,C=mk(Math.ceil(w*RS),Math.ceil(h*RS)),px=PX;PX=RS;
  let foreP;on(C,()=>{g.scale(RS,RS);g.translate(-X,-Y);const M=MT.skin,sk=()=>lg(0,84-188,0,850-188,[0,M.t],[1,M.b]),shade=(P,PXT)=>{g.save();trace(P);g.clip();g.fillStyle=sk();g.fillRect(X,Y,w,h);soft(PXT,-13,-10,15,M.s,.72);soft(PXT,12,3,11,M.s,.42);soft(PXT,-6,7,6,M.l,.6);g.restore()};
    const bl=(p,a,v,ra,rv,b,col,al,q=0)=>{const T=p===pu?t0:t1,L=p===pu?u:f;const o=p([a,v]);g.save();g.translate(o[0],o[1]);g.rotate(-T+q);blob(arc(0,0,ra,rv*L),b,col,al);g.restore()},li=(p,Q,wd,al=.85)=>ink(S(Q.map(p)),1,wd,SK.i,.95,al);
    // outline of the whole arm first, so nothing is drawn across the elbow
    const rim=P=>{g.save();g.strokeStyle=INK;g.lineWidth=13;g.lineJoin='round';trace(P);g.stroke();g.restore()};rim(U);rim(F);
    shade(U,UX);g.save();trace(U);g.clip();bl(pu,38,.09,40,.13,11,SK.l,.6);bl(pu,46,.04,20,.06,7,'#FFE6C6',.4);
    [[[92,.25],[56,.36],[24,.46],[-8,.38],[-44,.24]]].forEach(q=>blob(tube(S(q.map(pu)),x=>26*Math.sin(Math.PI*x)+6),6,SK.s,.62));bl(pu,-22,.60,34,.17,10,SK.l,.62);bl(pu,-28,.55,17,.08,6,'#FFE6C6',.45);blob(tube(S([[36,.44],[44,.62],[36,.88]].map(pu)),x=>22*Math.sin(Math.PI*x)+4),6,SK.s,.6);bl(pu,60,.6,11,.13,6,SK.l,.45);bl(pu,-16,.86,34,.05,7,SK.s,.45);g.restore();
    li(pu,[[94,.24],[62,.35],[24,.455]],5.4,.9);li(pu,[[24,.455],[-6,.38],[-34,.27]],4.2,.6);li(pu,[[30,.46],[44,.62],[40,.80],[30,.90]],4.6,.8);li(pu,[[-56,.80],[-30,.87],[4,.86]],3.8,.65);
    {const e=[];for(let i=0;i<7;i++)e.push(i);e.forEach(i=>{const a=pu([-70+i*1.5,.46+i*.045]),b=pu([-52,.475+i*.045]);ink([a,[(a[0]+b[0])/2,(a[1]+b[1])/2+2],b],1,2.4,SK.i,1,.45)})}
    // forearm over it, with the bend shaded where the two press together
    if(big){g.save();trace(U);g.clip();blob(F,12,SK.s,.6);g.restore()}
    foreP=()=>{shade(F,FX);g.save();trace(F);g.clip();if(big){const q=pf([sg*46,.06]);blob(arc(q[0],q[1],44,40),12,SK.s,.4)}
    bl(pf,44,.22,21,.15,8,SK.l,.6);bl(pf,-30,.24,24,.17,9,SK.l,.55);bl(pf,46,.17,10,.07,5,'#FFE6C6',.42);blob(tube(S([[20,.02],[14,.24],[12,.5],[6,.8]].map(pf)),x=>19*Math.sin(Math.PI*(.15+.8*x))+3),6,SK.s,.56);bl(pf,4,.88,12,.1,6,SK.l,.35);g.restore();
    li(pf,[[34,-.06],[22,.12],[18,.32],[20,.52]],4.8,.8);li(pf,[[-22,.40],[-14,.62],[-10,.86]],3.6,.55);li(pf,[[14,.66],[12,.80],[12,.94]],3.2,.5)};foreP();
    const Eo=sg>0?Fo:Fi;ink(S((big?[[Eo[0][0]*.8,-.02],...Eo.slice(1,6)]:[[Eo[0][0]*.98,-.05],[Eo[1][0]*.86,.10],[Eo[1][0]*.66,.22]]).map(pf)),1,big?6.5:4.6,big?INK:SK.i,.8,big?1:.8);
    if(Math.abs(be)>.5){const m=n(t0+be/2),o=[E[0]-sg*m[0]*34,E[1]-sg*m[1]*34];ink(S([[o[0]-9,o[1]-7],[o[0]+2,o[1]+3],[o[0]+10,o[1]-4]]),1,3.4,SK.i,1,.5)}
    // melt the inner shoulder into the chest
    g.globalCompositeOperation='destination-out';g.fillStyle=rg(-104,-20,112,[0,'#000'],[.42,'#000'],[1,'rgba(0,0,0,0)']);g.fillRect(-260,-190,300,340)});PX=px;
  let C2;const alone=()=>{if(C2)return C2;C2=mk(C.width,C.height);const q=PX;PX=RS;on(C2,()=>{g.scale(RS,RS);g.translate(-X,-Y);g.strokeStyle=INK;g.lineWidth=13;g.lineJoin='round';trace(F);g.stroke();foreP()});PX=q;return C2};
  r={full:()=>g.drawImage(C,X,Y,w,h),fore:()=>g.drawImage(alone(),X,Y,w,h),at:(bone,v,fn)=>{const o=(bone?pf:pu)([0,v]);g.save();g.translate(o[0],o[1]);g.rotate(-(bone?t1:t0));fn();g.restore()}};
  if(ARMC.size>40)ARMC.delete(ARMC.keys().next().value);ARMC.set(key,r);return r}
sprite('torso',-330,90,330,960,()=>{torsoSkin();
  // lotus kavach
  paint(KAV,MT.gold,{n:110,w:9,seed:3,fx:()=>{two(s=>{blob(S(mm(s,[[20,420],[120,440],[214,390],[200,470],[110,500],[20,480]]),true),18,'#6E2A14',.55);blob(arc(s*112,300,66,46),22,'#FFE596',.5)});blob(S([[-10,250],[10,250],[12,600],[-12,600]],true),9,'#6E2A14',.4)}});
  emb(S([[-172,128],[-134,192],[-66,244],[0,262],[66,244],[134,192],[172,128]]),13);emb(S([[-190,522],[-108,552],[0,608],[108,552],[190,522]]),12);
  two(s=>{const m=P=>S(mm(s,P));emb(m([[22,470],[70,452],[112,404],[118,352]]),8);emb(mm(s,spiral(92,352,28,1.6,0,-1)),7);emb(m([[118,470],[164,440],[186,390],[186,340]]),7);emb(mm(s,spiral(166,338,20,1.4,0,-1)),6);emb(m([[30,500],[84,510],[128,496]]),6);emb(mm(s,spiral(128,510,15,1.3,-1.6,1)),5);
    emb(m([[46,276],[92,256],[140,206],[168,150]]),4);for(let i=0;i<4;i++){const u=i/3;gem(s*lerp(56,166,u),lerp(286,186,Math.pow(u,.85))+4,6,'#C8202E')}});
  lotus(0,452,92);lotus(0,452,58,MT.goldD);gem(0,430,17,'#C8202E');pearl(0,520,8);pearl(0,548,6);
  // cracks of old battles, small scratches
  [[-150,330,40],[96,560,-26],[180,250,30]].forEach(([x,y,d],i)=>ink([[x,y],[x+d*.5,y+14],[x+d,y+20]],1,3.5,'#6a2a12',1,.8));
},1.35);
sprite('collar',-200,10,190,300,()=>{two(s=>[[150,98],[116,150],[66,186]].forEach(([x,y],i)=>{const a=[.55,.95,1.25][i];paint(petal(s*x,y,s>0?a:Math.PI-a,62,44),MT.goldD,{k:.35,n:6,w:5});gem(s*(x+Math.cos(a)*27),y+Math.sin(a)*27,8,'#1F56C4','#9FD0FF')}));
  paint(petal(0,196,Math.PI/2,78,54),MT.goldD,{k:.35,n:8,w:6});gem(0,226,14,'#C8202E');
  const O=[[164,70],[140,130],[86,182],[0,206]],I=[[0,160],[66,140],[108,98],[124,52]];paint(S([...O.slice(0,3),O[3],...mir(O.slice(0,3)).reverse(),...mir(I.slice(1)).reverse().map((p,i)=>i?p:[...p,1]),I[0],...I.slice(1)],true),MT.gold,{k:.5,n:16,w:7});
  two(s=>[[134,86],[108,130],[62,162]].forEach(([x,y],i)=>emb(mm(s,spiral(x,y,13,1.3,2,1)),4)));gem(0,182,8)});
// ===== BELT =====
sprite('belt',-230,720,230,1000,()=>{const T=[[184,772],[100,800],[0,810]],B=[[0,884],[108,872],[200,842]];paint(S([[-184,772,1],[-100,800],...T.slice().reverse().map((p,i)=>i===2?[...p,1]:p),[200,842,1],[108,872],[0,884],[-108,872],[-200,842,1]],true),MT.red,{k:.7,n:26,w:8,dir:.1});
  [[-190,794,-96,822,190],[-194,818,-100,848,194]].forEach(q=>ink(S([[q[0],q[1]],[q[2],q[3]],[0,q[3]+10],[-q[2],q[3]],[q[4],q[1]]]),1,4,'#3a0a18',.8,.8));
  emb(S([[-186,778],[-100,806],[0,816],[100,806],[186,778]]),7);emb(S([[-198,840],[-106,868],[0,880],[106,868],[198,840]]),7);
  two(s=>{[60,110,156].forEach((x,i)=>{const y=880-i*i*4-i*4;emb([[s*x,y],[s*x,y+20],[s*x,y+34]],4);paint(petal(s*x,y+30,Math.PI/2,38,24),MT.gold,{k:.25,n:3,w:4})})});
  paint(arc(0,846,62,58),MT.gold,{k:.6,n:14,w:8});emb(arc(0,846,46,43),5);lotus(0,868,46,MT.goldD);gem(0,846,15,'#1F56C4','#9FD0FF')});
// ===== ARMS (hang along +y, origin = joint; drawn for the viewer's right side) =====
sprite('band',-110,-60,110,70,()=>{g.translate(0,-236);g.scale(1.08,1);
  paint(S([[-70,196,1],[0,214],[68,192,1],[66,262,1],[0,282],[-66,264,1]],true),MT.gold,{k:.5,n:12,w:7});emb(S([[-68,206],[0,224],[66,202]]),5);emb(S([[-64,256],[0,274],[62,254]]),5);paint(petal(0,232,-Math.PI/2,64,46),MT.gold,{k:.35,n:6,w:6});gem(0,236,14);two(s=>gem(s*38,240-4,7,'#1f8a5c','#B0FFD0'))});
sprite('pauldron',-160,-140,190,170,()=>{ // two layers of petals over the shoulder
  paint(S([[-86,-20],[-40,-60],[40,-70],[112,-30],[146,50],[140,136,1],[96,112],[52,140,1],[14,112],[-26,130,1],[-56,70]],true),MT.goldD,{k:.7,n:26,w:8});
  paint(S([[-96,-34],[-52,-88],[30,-100],[100,-62],[132,14],[126,74,1],[80,52],[40,80,1],[2,54],[-40,70,1],[-72,24]],true),MT.gold,{k:.7,n:26,w:8});emb(S([[-84,-26],[-40,-72],[34,-82],[94,-44],[118,18]]),7);emb(spiral(24,-10,30,1.6,2.4,1),7);gem(24,-10,10);emb(S([[-56,40],[-20,20],[0,24]]),5)});
sprite('bracer',-110,20,110,310,()=>{g.scale(1.1,1);
  paint(S([[-74,70,1],[0,44],[74,70,1],[66,160],[46,268,1],[0,284],[-46,268,1],[-68,160]],true),MT.gold,{k:.6,n:34,w:8,seed:5});emb(S([[-58,84],[0,58],[56,84]]),7);emb(S([[-43,258],[0,274],[43,258]]),7);lotus(0,196,50,MT.goldD);emb(S([[0,204],[0,226],[0,246]]),5);two(s=>emb(mm(s,spiral(22,116,17,1.4,.4,-1)),5));gem(0,180,10,'#1F56C4','#9FD0FF')});
// ===== HANDS ===== drawn like the arms: one silhouette, fingers grow out of the palm (no line at the root).
// frame: wrist at 0,0, fingers toward +y. Back of the hand: thumb at -x. Palm view: thumb at +x.
const HX=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
const hskin=()=>lg(0,-10,0,215,[0,HX(MT.skin.t,MT.skin.b,.22)],[1,HX(MT.skin.t,MT.skin.b,.82)]);
const layer=(fn,mask)=>{const c=mk(g.canvas.width,g.canvas.height),T=g.getTransform();on(c,()=>{g.setTransform(T);fn();if(mask){g.globalCompositeOperation='destination-out';mask()}});g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0);g.restore()};
// f = {p: root > knuckle > joint > tip, w, nail, back (creases of the back) , curl}
const fShape=f=>{f={...f,w:f.w+(f.top?1.5:2.2)};const C=S(f.p,false,8),n=C.length-1,bp=(u,c,s)=>Math.exp(-Math.pow((u-c)/s,2)),j=f.j||[.5,.78],W=u=>f.w*(1.02-.24*u+.075*bp(u,j[0],.09)+.05*bp(u,j[1],.07)-.03*bp(u,(j[0]+j[1])/2,.07)),L=[],R=[];let a=0;
  C.forEach((c,i)=>{const q=C[Math.min(n,i+1)],r=C[Math.max(0,i-1)];a=Math.atan2(q[1]-r[1],q[0]-r[0]);const w=W(i/n)/2;L.push([c[0]+Math.sin(a)*w,c[1]-Math.cos(a)*w]);R.push([c[0]-Math.sin(a)*w,c[1]+Math.cos(a)*w])});
  const e=C[n],w=W(1)/2,cap=[];for(let i=1;i<10;i++){const q=-Math.PI/2+Math.PI*i/10,x=Math.cos(q)*w*1.12,y=Math.sin(q)*w;cap.push([e[0]+Math.cos(a)*x-Math.sin(a)*y,e[1]+Math.sin(a)*x+Math.cos(a)*y])}
  const rc=[];if(f.round){const o=C[0],b=Math.atan2(C[1][1]-o[1],C[1][0]-o[0]),q0=W(0)/2;for(let i=1;i<10;i++){const q=Math.PI/2+Math.PI*i/10,x=Math.cos(q)*q0*.8,y=Math.sin(q)*q0;rc.push([o[0]+Math.cos(b)*x-Math.sin(b)*y,o[1]+Math.sin(b)*x+Math.cos(b)*y])}}
  const at=u=>{const i=Math.min(n-1,Math.floor(u*n)),c=C[i],d=C[i+1];return{p:c,a:Math.atan2(d[1]-c[1],d[0]-c[0]),w:W(u)}};return{...f,poly:[...L,...cap,...R.slice().reverse(),...rc],open:[...L.slice(f.k??3),...cap,...R.slice(f.k??3).reverse(),...rc,...(f.round?[L[0]]:[])],e,a,j,at,ew:w*2}};
const fDraw=F=>layer(()=>{g.save();trace(F.poly);g.clip();g.fillStyle=hskin();g.fillRect(-140,-40,280,320);soft(F.poly,-F.w*.2,-F.w*.12,F.w*.22,MT.skin.s,.6);soft(F.poly,F.w*.16,0,F.w*.16,MT.skin.s,.34);
    F.j.forEach((u,i)=>{const q=F.at(u);blob(arc(q.p[0]-1.5,q.p[1]-2,F.w*.24,F.w*.24),3.5,MT.skin.l,F.back?.55:.2);if(!F.back){const m=F.at(Math.max(0,u-.14));blob(arc(m.p[0],m.p[1],F.w*.25,F.w*.34),4,'#E8AFA4',.42)}});blob(arc(F.e[0]-Math.cos(F.a)*2,F.e[1]-Math.sin(F.a)*2,F.w*.26,F.w*.26),4,'#E0A4A2',.45);g.restore();
    F.j.forEach((u,i)=>{const q=F.at(u);g.save();g.translate(...q.p);g.rotate(q.a);const h=q.w*(F.back?.26:.36);ink(S(F.back?[[-1.5,-h],[2,0],[-1.5,h]]:[[1,-h],[-1,0],[1,h]]),1,2.4,'#3f2450',1,.62);if(F.back&&!i)ink(S([[4,-h*.7],[6.5,0],[4,h*.7]]),1,1.9,'#3f2450',1,.42);g.restore()});
    if(F.nail){g.save();g.translate(F.e[0],F.e[1]);g.rotate(F.a);const a=F.ew*.36,b=F.ew*.3,x=F.ew*.12+(F.nx||0);g.translate(x,F.ny||0);const N=S([[-a,-b*.8],[-a*1.25,0],[-a,b*.8],[a*.4,b],[a*.95,b*.45],[a*.95,-b*.45],[a*.4,-b]],true,6);g.fillStyle='#D59BA4';trace(N);g.fill();ink(N,1,1.8,'#4a2648',.1,.85);g.fillStyle='rgba(255,240,232,.75)';g.beginPath();g.ellipse(-a*.1,-b*.35,a*.55,b*.2,0,0,TAU);g.fill();g.restore()}
    ink(F.open,1,3.9,INK,.5)},
  F.fade===0?null:()=>{const o=F.p[0],z=(F.fade||24)*1.15;g.fillStyle=rg(o[0],o[1],z,[0,'#000'],[.5,'#000'],[1,'rgba(0,0,0,0)']);g.fillRect(-140,-40,280,320)});
// palm P, fingers behind it, fingers in front, marks on the palm
const hand=(P,Fs,marks)=>{const Q=S(P,true),F=Fs.map(fShape);g.save();g.beginPath();g.rect(-140,-3,280,300);g.clip();g.strokeStyle=INK;g.lineWidth=8;g.lineJoin='round';[Q,...F.map(f=>f.poly)].forEach(q=>{trace(q);g.closePath();g.stroke()});g.restore();g.fillStyle=hskin();F.forEach(f=>{trace(f.poly);g.fill()});
  g.save();trace(Q);g.clip();g.fillStyle=hskin();g.fillRect(-140,-40,280,320);soft(Q,-10,3,11,MT.skin.s,.5);soft(Q,8,3,8,MT.skin.s,.3);marks&&marks(0);g.restore();const mid=F.filter(f=>!f.top),top=F.filter(f=>f.top);mid.forEach(fDraw);marks&&marks(1);top.forEach(fDraw);
  paint(S([[-35,-6,1],[0,2],[35,-6,1],[35,13,1],[0,21],[-35,13,1]],true),MT.gold,{k:.25,n:4,w:5});for(let i=-2;i<=2;i++)pearl(i*13,8-Math.abs(i)*1.5,4)};
const BACK=[[-31,-14],[-33,12],[-40,36],[-45,62],[-45,86],[-37,102],[0,109],[32,102],[43,86],[44,58],[38,28],[32,8],[31,-14]],PALM=[[-31,-14],[-34,12],[-43,42],[-46,70],[-42,94],[-28,106],[4,110],[34,105],[45,90],[48,66],[44,36],[35,12],[31,-14]];
// back of the hand: knuckles and tendons
const backM=(y,xs)=>l=>{if(!l){xs.forEach(([x,q],i)=>{blob(arc(x,y+q,8.5,7),4,MT.skin.l,.6);blob(arc(x+(i<2?9:10),y+q+3,3,7),3,MT.skin.s,.4)});blob(arc(2,46,20,26),10,MT.skin.l,.22)}else{xs.forEach(([x,q])=>ink(S([[x-6,y+q-3],[x,y+q-8],[x+6,y+q-3]]),1,2.2,'#3f2450',1,.45));xs.slice(0,3).forEach(([x,q])=>ink(S([[x,y+q-16],[x*.8,y+q-32],[x*.62,y+q-46]]),1,2.4,'#3f2450',1,.38))}};
const KN=[[-31,0],[-10,3],[12,2],[31,-5]];
sprite('h_relax',-110,-20,110,260,()=>hand(BACK,[
  {p:[[32,72],[35,100],[38,132],[36,156]],w:19.5,nail:1,back:1},{p:[[12,78],[13,108],[15,148],[12,178]],w:22.5,nail:1,back:1},{p:[[-10,80],[-11,110],[-10,154],[-13,188]],w:23.5,nail:1,back:1},{p:[[-31,76],[-34,106],[-35,144],[-32,172]],w:22.5,nail:1,back:1},
  {p:[[-20,22],[-45,52],[-59,82],[-60,108]],w:26,j:[.46,.76],nail:1,back:1,nx:-1,top:1,fade:34,k:7}],backM(92,KN)),2);
const palmM=l=>{if(!l){blob(arc(27,46,15,30,0,TAU,.35),8,'#EBB3A6',.62);blob(arc(-30,52,11,30),8,'#EBB3A6',.45);[[30,94],[9,98],[-12,97],[-31,88]].forEach(([x,y])=>blob(arc(x,y,9,6),4,'#EBB3A6',.55));blob(arc(-2,62,15,19),9,MT.skin.s,.34)}else{ink(S([[43,79],[20,76],[5,54],[6,24]]),1,3.2,'#3f2450',.9,.72);ink(S([[43,80],[12,77],[-26,58]]),1,2.8,'#3f2450',1,.62);ink(S([[-43,80],[-14,84],[12,97]]),1,2.8,'#3f2450',1,.62)}};
sprite('h_open',-130,-20,130,280,()=>hand(PALM,[
  {p:[[-31,74],[-37,102],[-45,130],[-52,154]],w:19.5},{p:[[-12,80],[-14,110],[-18,152],[-21,183]],w:22.5},{p:[[10,82],[12,112],[14,158],[15,193]],w:23.5},{p:[[31,78],[36,106],[43,146],[47,176]],w:22.5},
  {p:[[16,24],[45,50],[67,74],[84,98]],w:27,j:[.5,.8],top:1,fade:36,k:8}],palmM),2);
// fist from the back (thumb folded in front of the first finger), and the same fist from the palm side holding a bow
sprite('h_fist',-110,-20,110,180,()=>hand([[-31,-14],[-34,14],[-43,42],[-45,72],[-36,90],[0,95],[33,90],[44,72],[43,40],[34,12],[31,-14]],[
  {p:[[32,58],[33,80],[31,96]],w:22,j:[.42,.99],back:1},{p:[[11.5,60],[12,84],[10.5,101]],w:24,j:[.42,.99],back:1},{p:[[-11,60],[-11,85],[-11.5,103]],w:24.5,j:[.42,.99],back:1},{p:[[-33,58],[-34,81],[-33,98]],w:23.5,j:[.42,.99],back:1},
  {p:[[-18,20],[-44,42],[-55,70],[-46,95]],w:25,j:[.48,.78],nail:1,back:1,top:1,fade:34,k:7}],backM(76,KN)),2);
const curled=(x,w,y=112,l=45)=>({p:[[x,y],[x+.5,y-l*.34],[x+.5,y-l*.68],[x,y-l]],w,j:l<40?[.4,.99]:[.35,.7],fade:0,k:0,round:1});
const GP=[[-31,-14],[-34,14],[-45,42],[-48,76],[-44,104],[-20,117],[20,117],[44,106],[48,74],[45,38],[35,12],[31,-14]],gripM=l=>{if(!l)blob(arc(30,34,15,22),8,'#EBB3A6',.5)};
sprite('h_grip',-110,-20,110,180,()=>hand(GP,[curled(-34,21,107),curled(-12,23.5),curled(11,24,112,37),curled(33.5,22.5,108,24),{p:[[22,18],[48,42],[43,70],[12,82]],w:26,j:[.5,.8],nail:1,back:1,top:1,fade:32,k:7}],gripM),2);
sprite('h_index',-110,-20,110,280,()=>hand([[-31,-14],[-34,14],[-45,42],[-48,74],[-44,100],[-20,110],[14,109],[36,104],[46,84],[46,40],[35,12],[31,-14]],[
  {p:[[31,72],[32,102],[33,148],[31,184]],w:23.5},curled(-34,21,102),curled(-12,23.5,106),curled(11,23.5,106,28),{p:[[24,18],[48,44],[36,70],[2,78]],w:26,j:[.5,.8],nail:1,back:1,top:1,fade:32,k:7}],gripM),2);
// little finger raised (Govardhan), palm side
sprite('h_kani',-110,-20,110,280,()=>hand([[-31,-14],[-34,14],[-45,42],[-48,74],[-44,100],[-20,109],[14,110],[38,104],[46,84],[46,40],[35,12],[31,-14]],[
  {p:[[-32,72],[-35,100],[-38,132],[-37,160]],w:20.5},curled(-11,23.5,106),curled(12,23.5,107,37),curled(34,22,103,24),{p:[[24,18],[48,44],[40,68],[10,78]],w:26,j:[.5,.8],nail:1,back:1,top:1,fade:32,k:7}],gripM),2);
// flute: fingers arch over the bamboo (it crosses at y 128), the thumb holds it from below; B lifts another finger
[['A',2],['B',0]].forEach(([n,up])=>sprite('h_play'+n,-120,-20,120,210,()=>{const u=i=>i===up?1:0,f=(i,x,y,k,m,e,w)=>({p:[[x,y],k,[m[0]+u(i)*3,m[1]+u(i)*6],[e[0]+u(i)*5,e[1]+u(i)*13]],w,nail:1,back:1,j:[.48,.8]});
  hand(BACK,[f(3,32,70,[37,98],[41,122],[38,140],19.5),f(2,12,76,[14,106],[17,136],[15,156],22.5),f(1,-10,78,[-10,110],[-8,142],[-9,163],23.5),f(0,-31,74,[-34,104],[-33,134],[-29,155],22.5),
  {p:[[-20,22],[-46,48],[-61,72],[-62,96]],w:25.5,j:[.46,.76],nail:1,back:1,top:1,fade:34,k:7}],backM(90,KN))},2));
// ===== LEGS =====
const thighP=()=>{const P=S([[-116,-120],[40,-136],[156,-92],[212,40],[232,200],[218,380],[198,520],[190,630],[150,716],[44,752],[-44,744],[-104,690],[-96,560],[-74,430],[-94,270],[-118,90]],true);
  const F=[[[-70,-90],[60,40],[160,240],[196,470]],[[-80,-50],[24,140],[112,370],[156,640]],[[-90,30],[-16,230],[52,460],[86,716]],[[-104,130],[-62,340],[-14,540],[8,736]],[[50,-120],[150,10],[204,170],[214,330]],[[-40,-110],[100,20],[186,200],[210,400]]];
  paint(P,MT.cloth,{n:120,w:9,dir:1.15,da:.12,fx:()=>{F.forEach((q,i)=>{const L=S(q),w=[54,58,50,44,36,26][i];blob(tube(L.map(p=>[p[0]-12,p[1]+10]),u=>w*Math.pow(Math.sin(Math.PI*(.08+.9*u)),.8)),9,'#5A2A16',.72);blob(tube(L.map(p=>[p[0]+w*.42,p[1]-6]),u=>w*.42*Math.sin(Math.PI*u)+1),5,'#FFF0AC',.72)});
    [[[200,560],[130,590],[60,680]],[[-90,570],[-30,610],[10,700]],[[180,650],[110,670],[60,730]],[[-104,640],[-50,660],[-20,730]]].forEach(q=>{blob(tube(S(q),u=>30*Math.sin(Math.PI*u)+2),6,'#5A2A16',.65)});blob(S([[-130,80],[-90,60],[-60,420],[-90,560],[-130,560]],true),14,'#4a1d18',.6)}});
  F.forEach((q,i)=>ink(S(q),1,[7,7,6,6,5,4][i],'#48200F',.95,.95));[[[200,560],[130,590],[60,680]],[[-90,570],[-30,610],[10,700]],[[120,100],[170,210],[180,320]],[[0,380],[30,480],[40,580]]].forEach(q=>ink(S(q),1,4,'#48200F',1,.8));
  emb(S([[-104,694],[-44,740],[44,748],[150,712],[188,640]]),12)};
sprite('thigh',-190,-150,270,820,thighP,1);
sprite('shin',-130,-80,150,700,()=>{paint(S([[-70,-60],[70,-60],[86,60],[92,180],[70,340],[50,520],[48,610],[-44,610],[-48,520],[-62,340],[-78,180],[-76,50]],true),MT.skin,{n:46,w:8});
  paint(S([[-70,50,1],[4,-30,1],[80,50,1],[86,190],[66,350],[50,500,1],[0,526],[-46,500,1],[-58,350],[-76,190]],true),MT.goldD,{n:60,w:9,seed:4});emb(S([[-62,64],[4,-6],[74,64]]),9);emb(S([[-46,484],[0,510],[50,484]]),9);emb(S([[4,40],[4,240],[2,470]]),6);lotus(4,150,56);gem(4,136,12);two(s=>{emb(S([[4+s*20,250],[4+s*44,290],[4+s*34,340]]),6);emb(spiral(4+s*28,376,17,1.4,s>0?0:3.14,s),5)});
  emb(S([[-46,570],[0,590],[48,570]]),10);for(let i=-3;i<=3;i++)pearl(i*14,588-Math.abs(i)*3,6)},1);
sprite('foot',-120,-60,190,150,()=>{paint(S([[-46,-50],[46,-50],[60,0],[80,56],[98,104],[84,128],[20,136],[-36,134],[-50,104],[-50,40]],true),MT.skin,{k:.8,n:20,w:8});[[92,112,11,11],[72,121,12,12],[49,128,13,13],[24,132,14,14],[-12,133,21,18]].forEach(([x,y,a,b],i)=>{paint(arc(x,y,a,b),MT.skin,{k:.2,n:0,w:5});g.fillStyle='#C98AA0';g.beginPath();g.ellipse(x,y+3,a*.5,b*.42,0,0,TAU);g.fill()})},1);
// ===== CLOTH, live =====
function cloth(L,w,t,ph,M,o={}){const C=S(L.map((p,i)=>{const u=i/(L.length-1),q=u*(o.amt||1);return[p[0]+q*(40*Math.sin(t*1.5-u*3+ph)+16*Math.sin(t*2.9-u*5+ph))+u*u*LAG[0]*1.5,p[1]+q*16*Math.sin(t*1.9-u*2+ph)+u*u*LAG[1]*1.5]}),false,10),n=C.length,T=tube(C,u=>w*(o.neck&&u<.16?.12+.88*ss(u/.16):1)*(.62+.62*u+.16*Math.sin(u*8+t*1.4+ph))*(u>.6?Math.pow(1-(u-.6)/.4*.97,.62):1)),[x0,y0,x1,y1]=box(T);
  g.save();trace(T);g.clip();g.fillStyle=lg(x0,y0,x1,y1,[0,M.t],[1,M.b]);g.fillRect(x0,y0,x1-x0,y1-y0);
  const along=(f,a,b)=>{const L2=[];for(let i=Math.floor(a*n);i<b*n;i++){const u=i/n,q=cl(f+.07*Math.sin(u*7+t*1.2+f*9)),A=T[i],B=T[2*n-1-i];if(B)L2.push([lerp(A[0],B[0],q),lerp(A[1],B[1],q)])}return L2};
  for(let j=0;j<9;j++){const f=.04+j*.115,a=.35*rnd(j+ph),b=.6+.4*rnd(j*3+ph),L2=along(f,a,b);if(L2.length<4)continue;[.3,.19,.1].forEach(q=>ink(L2,1,w*q,M.s,1,.16));ink(L2.map(p=>[p[0]+w*.075,p[1]]),1,w*.06,M.l,1,.42);ink(L2,1,3,INK,1,.55)}
  if(o.zari)for(let q=1;q<13;q++){const i=Math.floor(q/13.5*n),a=T[i],b=T[2*n-1-i];if(a&&b){buti(lerp(a[0],b[0],.5+(q%2?.17:-.17)),lerp(a[1],b[1],.5+(q%2?.17:-.17)),w*.075)}}
  g.restore();[T.slice(1,n),T.slice(n,2*n-1)].forEach(e=>{ink(e,1,o.zari?17:11,'#8a4a18',.2);ink(e,1,o.zari?11:6,'#F9DC86',.3)});ink(T,1,4.6,INK,.4)}
// ===== CHAKRA =====
sprite('chakra',-230,-230,230,230,()=>{for(let i=0;i<24;i++){const a=i/24*TAU;g.save();g.rotate(a);paint(S([[-22,-150],[0,-222,1],[26,-146]],true),MT.gold,{k:.2,n:0,w:4});g.restore()}
  const ring=(R,r,M)=>{g.save();g.fillStyle=rg(0,0,R,[r/R,M.b],[(r/R+1)/2,M.l],[1,M.b]);g.beginPath();g.arc(0,0,R,0,TAU);g.arc(0,0,r,0,TAU,true);g.fill();g.restore();ink(arc(0,0,R),1,5,INK,.1);ink(arc(0,0,r),1,5,INK,.1)};ring(164,118,MT.gold);for(let i=0;i<8;i++){g.save();g.rotate(i/8*TAU);paint(petal(30,0,0,92,34),MT.goldD,{k:.3,n:0,w:5});gem(140,0,9);g.restore()}ring(44,18,MT.gold);gem(0,0,16,'#1F56C4','#9FD0FF')},1.5);
function chakra(x,y,s,t,a=1){if(a<=0)return;g.save();g.translate(x,y);g.scale(s,s*.97);g.globalAlpha*=a;g.globalCompositeOperation='lighter';g.fillStyle=rg(0,0,520,[0,'rgba(255,214,120,.75)'],[.35,'rgba(255,150,50,.35)'],[1,'rgba(255,110,30,0)']);g.fillRect(-520,-520,1040,1040);for(let i=0;i<14;i++){g.save();g.rotate(i/14*TAU-t*1.4+rnd(i));g.fillStyle=lg(180,0,430+80*rnd(i+3),0,[0,'rgba(255,230,160,.55)'],[1,'rgba(255,180,80,0)']);g.beginPath();g.moveTo(180,-7);g.lineTo(510,0);g.lineTo(180,7);g.fill();g.restore()}
  g.globalCompositeOperation='source-over';for(let i=2;i>=0;i--){g.save();g.rotate(t*9-i*.1);if(i)g.globalAlpha*=.28;put('chakra');g.restore()}g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,240,190,.7)';g.lineWidth=6;g.beginPath();g.arc(0,0,206,t*14,t*14+4.4);g.stroke();g.restore()}

// ===== SIDE FACE (looks to the right) =====
const SF=S([[84,-404],[108,-366],[122,-322],[125,-284],[121,-258,1],[110,-234],[120,-206],[142,-168],[163,-136,1],[156,-122],[132,-114,1],[134,-102],[143,-92],[128,-80,1],[138,-70],[128,-54],[126,-44],[134,-25],[125,-3],[100,6,1],[64,-7],[12,-38],[-30,-72],[-46,-94],[-54,-140],[-62,-240],[-40,-360],[20,-410]],true);
sprite('sface',-120,-440,200,40,()=>{HA=.14;paint(SF,{...MT.skin,t:'#E4B08E',b:'#866894'},{n:70,da:.07,w:9,fx:()=>{g.fillStyle=lg(0,-400,0,0,[0,'rgba(255,205,150,.5)'],[.45,'rgba(230,150,130,.2)'],[1,'rgba(90,70,150,.25)']);g.fillRect(-120,-430,320,460);
  blob(S([[-60,-150],[10,-150],[60,-116],[80,-70],[104,-20],[60,-6],[-50,-80]],true),10,'#3b2458',.62);blob(S([[56,-240],[112,-246],[112,-222],[70,-216],[50,-200]],true),7,'#4a2850',.6);blob(S([[40,-190],[96,-186],[110,-168],[60,-158]],true),8,'#FFD2A6',.55);blob(S([[-70,-420],[110,-420],[100,-350],[0,-330],[-40,-250],[-70,-240]],true),11,'#4a2440',.75);blob(S([[118,-212],[150,-160],[146,-150],[116,-190]],true),4,'#FFE0BA',.6);
  hatch([20,-130],[84,-70],7,-20,24,2.4,.4);hatch([-24,-84],[70,-14],7,-14,-20,2.2,.32)}});
  ink(S([[148,-124],[138,-132],[128,-126]]),1,5,INK,.7);ink(S([[130,-81],[112,-80],[95,-71]]),1,5.5,'#2a0e1c',.8);ink(S([[122,-52],[112,-48],[104,-50]]),1,3,'#43264e',1,.7);
  const E=S([[-46,-246],[-22,-266],[2,-250],[4,-212],[-10,-168],[-30,-152],[-42,-190]],true);paint(E,MT.skin,{k:.5,n:8,w:6});ink(S([[-34,-240],[-14,-246],[-8,-214],[-20,-186]]),1,4,'#43264e',.8);ink(S([[-26,-222],[-16,-206],[-24,-190]]),1,3,'#43264e',.8)});
HA=1;
sprite('shair',-330,-640,180,-90,()=>{
  chunk(S([[-150,-470],[-190,-520],[-170,-584],[-112,-606],[-56,-580],[-46,-520],[-80,-468]],true),[-112,-466],[-120,-600],3,40);
  [[[[-40,-250,1],[-90,-270],[-170,-250],[-206,-196],[-190,-140],[-130,-120],[-70,-150],[-48,-190,1]],[-50,-215],[-200,-180]],[[[-20,-290,1],[-90,-330],[-190,-320],[-222,-250],[-190,-216],[-110,-226],[-44,-244,1]],[-34,-268],[-214,-270]],[[[20,-330,1],[-50,-400],[-160,-410],[-212,-340],[-206,-290],[-120,-290],[-30,-284,1]],[0,-308],[-206,-352]],[[[70,-366,1],[30,-440],[-70,-480],[-160,-452],[-190,-390],[-110,-366],[10,-324,1]],[40,-346],[-164,-430]],[[[106,-372,1],[104,-424],[50,-470],[-40,-494],[-100,-470],[-70,-440],[20,-400],[66,-360,1]],[88,-366],[-50,-480]]].forEach(([P,r,e],i)=>chunk(S(P,true),r,e,i*3+2,40));
  paint(S([[-166,-478,1],[-112,-462],[-62,-476,1],[-64,-452,1],[-112,-438],[-164,-454,1]],true),MT.gold,{k:.3,n:6,w:5});
  const A=[[122,-372],[98,-414],[30,-446],[-60,-456],[-150,-436],[-214,-380]];paint(S([[...A[0],1],...A.slice(1,5),[...A[5],1],[-206,-352,1],[-146,-406],[-60,-424],[28,-414],[88,-382],[116,-346,1]],true),MT.gold,{k:.5,n:14,w:7});emb(S(A.map(p=>[p[0]*.97,p[1]+8])),4);[[60,-418],[0,-438],[-70,-440],[-140,-422]].forEach(([x,y],i)=>gem(x,y,6,i%2?'#1f8a5c':'#C8202E'));
  paint(S([[82,-392],[98,-460],[138,-500,1],[140,-440],[132,-370]],true),MT.gold,{k:.4,n:8,w:6});gem(116,-410,11,'#1F56C4','#9FD0FF')});
function sideHead(t,W,e){[[[-60,-200],[-150,-120],[-210,-60],[-330,-70],[-430,-10]],[[-40,-160],[-110,-60],[-170,20],[-290,30],[-370,90]],[[-80,-230],[-190,-190],[-280,-150],[-390,-170],[-490,-130]],[[-30,-130],[-70,-10],[-130,90],[-230,110],[-290,170]]].forEach((L,i)=>lock(L,[130,120,96,104][i],t*1.4,i*1.4,{amt:W*1.5}));
  put('sface');const E=cl(e.eyeL,0,1.1),c=(a,b)=>lerp(b,a,E),up=S([[54,-206],[72,c(-226,-202)],[92,c(-230,-200)],[108,c(-222,-203)]],false,2),fr=S([[108,c(-222,-203)],[110,-210],[104,-198]],false,2),lo=S([[104,-198],[80,-196],[54,-206]],false,2);
  if(E>.08){g.save();trace([...up,...fr,...lo]);g.clip();g.fillStyle='#EFE4E2';g.fillRect(40,-240,90,60);const gl=e.glow||0;g.fillStyle=lg(0,-228,0,-196,[0,'#1d1c5c'],[.5,'#3f55c8'],[1,gl>.3?'#FFD27A':'#8FC3FF']);g.beginPath();g.ellipse(98,-212,9,17,.06,0,TAU);g.fill();if(gl){g.fillStyle=`rgba(255,200,90,${.5*gl})`;g.fill()}g.fillStyle='#0b0616';g.beginPath();g.ellipse(101,-212,3.6,8,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(97,-219,3,0,TAU);g.fill();g.restore()}
  ink(up,1,9,'#160a16',.5);ink(S([[54,-206],[44,-212]],false,2),1,5,'#160a16',1);ink(lo,1,3,'#30173a',.9);ink(S([[60,-226],[80,c(-240,-222)],[104,c(-236,-220)]],false,2),1,3,'#3a1f40',1,.8);
  const b=e.browIn||0;poly(tube(S([[42,-252],[74,-266-b*3],[102,-258-b*9],[122,-244-b*13]],false,3),u=>u<.85?lerp(3,17,u/.85):12),'#1a0e1a');
  g.save();g.shadowColor='#FFC24A';g.shadowBlur=14;ink(S([[108,-336],[114,-306],[113,-280]],false,2),1,7,'#FFF1BE',.3);g.restore();
  lock([[-34,-300],[-52,-220],[-44,-130],[-70,-60],[-120,-30]],46,t*1.4,4,{amt:W*.8});
  [[-.95,.66],[-.2,.66],[-.58,.9]].forEach(([a,k],i)=>{g.save();g.translate(-118,-556);g.rotate(a+.06*W*Math.sin(t*2.6+i));g.scale(k,k);put('feather');g.restore()});put('shair');
  g.save();g.translate(-24,-150);g.rotate(.2*Math.sin(t*2.4));g.scale(.8,.8);put('kundal');g.restore()}
// ===== DHANUSH: x,y = grip; pull = how far the string is drawn (units), glow = energy =====
function dhanush(x,y,pull,t,glow=0,arrow=true){g.save();g.translate(x,y);const b=pull/900;
  const tipU=[-150-90*b,-640+36*b],tipD=[-150-90*b,640-36*b],nock=[-150-90*b-pull,0];
  two(s=>{const C=S([[0,s*40],[34,s*170],[14,s*330],[-60,s*480],[-150-60*b,s*(590-30*b)],[tipU[0],s*(640-36*b)],[-120-90*b,s*(700-40*b)]],false,6),T=tube(C,u=>lerp(56,15,Math.pow(u,.8)));g.save();poly(T,'#6B3A22');inside(T,()=>{g.fillStyle=lg(-60,0,60,0,[0,'#3a1a14'],[.55,'#8a4e2a'],[1,'#d08a4a']);g.fillRect(-400,-800,600,1600)});for(let j=0;j<5;j++)ink(C.map((p,i)=>[p[0]-14+j*7*(1-i/C.length),p[1]]),1,2.4,j%2?'#2a100c':'#C98348',1,.6);cel(T,-8,0,'#FFD39A',.8);ink(T,1,6,INK,.4);
    [.06,.2,.5,.74].forEach((u,i)=>{const q=C[Math.floor(u*(C.length-1))],q2=C[Math.floor(u*(C.length-1))+1],a=Math.atan2(q2[1]-q[1],q2[0]-q[0]),w=lerp(36,16,u);g.save();g.translate(q[0],q[1]);g.rotate(a);paint(S([[-13,-w,1],[13,-w,1],[13,w,1],[-13,w,1]],true),MT.gold,{k:.2,n:3,w:5});g.restore()});g.restore()});
  paint(S([[-24,-62,1],[24,-62,1],[28,0],[24,62,1],[-24,62,1],[-20,0]],true),MT.red,{k:.3,n:8,w:6});
  const str=[tipU,nock,tipD];g.lineJoin='round';[[7,'rgba(255,190,90,'+(.25+.5*glow)+')'],[2.8,'#FFF3D0']].forEach(([w,c])=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();str.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()});
  if(arrow){teer(nock[0],0,1,t,glow)}g.restore()}
function teer(x,y,s,t,glow){g.save();g.translate(x,y);g.scale(s,s);const L=1120;g.fillStyle=INK;g.fillRect(0,-8,L,16);g.fillStyle=lg(0,-6,0,6,[0,'#FFE2A0'],[1,'#8a4e2a']);g.fillRect(0,-5,L,10);two(q=>paint(S([[20,0,1],[-26,q*34,1],[70,q*34,1],[120,0,1]],true),MT.red,{k:.2,n:4,w:4}));
  paint(S([[L-10,-15,1],[L+34,-34,1],[L+130,0,1],[L+34,34,1],[L-10,15,1]],true),MT.gold,{k:.25,n:3,w:5});
  if(glow>0){g.globalCompositeOperation='lighter';g.globalAlpha=glow;const R=260+30*Math.sin(t*31);g.fillStyle=rg(L+70,0,R,[0,'rgba(255,250,220,1)'],[.18,'rgba(255,205,110,.85)'],[.5,'rgba(255,130,40,.35)'],[1,'rgba(255,90,20,0)']);g.fillRect(L+70-R,-R,2*R,2*R);for(let i=0;i<9;i++){const a=rnd(i+Math.floor(t*24)*3)*TAU,r=90+170*rnd(i*3+Math.floor(t*24));const P=[[L+70,0]];for(let j=1;j<=4;j++)P.push([L+70+Math.cos(a+(rnd(i+j+Math.floor(t*24))-.5)*.7)*r*j/4,Math.sin(a+(rnd(i*2+j+Math.floor(t*24))-.5)*.7)*r*j/4]);ink(P,1,5,'#FFF0C0',.9)}}g.restore()}

// ===== EXPRESSIONS and POSES =====
const EXP={shaant:{eyeL:.62,eyeR:.62,smile:.35},muskaan:{eyeL:.85,eyeR:.85,smile:.95,wide:.35,browIn:.45,browOut:.15},hansi:{eyeL:0,eyeR:0,happy:1,smile:1,open:.55,wide:.6,browIn:1.0,browOut:.1},krodh:{eyeL:.72,eyeR:.72,smile:-.4,browIn:-.95,browOut:.35,glow:.75},garjan:{eyeL:.95,eyeR:.95,smile:-.3,open:.85,wide:.45,teeth:2,browIn:-1.1,browOut:.5,glow:1},hairaan:{eyeL:1.13,eyeR:1.13,smile:-.1,open:.5,teeth:0,wide:-.35,browIn:.8,browOut:.8},dhyan:{eyeL:0,eyeR:0,smile:.25},karuna:{eyeL:.66,eyeR:.66,smile:-.15,browIn:.8,browOut:-.45,ly:.3}};
const POSE={khada:{aR:[.2,.16,0],aL:[.26,.1,0],hR:'relax',hL:'relax',lR:[.13,.05],lL:[.08,-.02],lean:.015,hip:8},abhay:{aR:[.42,2.35,.1],aL:[.24,.2,0],hR:'open',hL:'relax',lR:[.1,-.02],lL:[.15,.06],lean:-.015,hip:-8},chakra:{aR:[1.05,1.92,.08],aL:[.36,.25,0],hR:'index',hL:'fist',head:.03,lR:[.24,.1],lL:[.2,-.02],lean:-.03,hip:-12},yuddh:{aR:[.62,1.0,0],aL:[.75,.35,0],hR:'fist',hL:'fist',lR:[.5,.42],lL:[.34,-.04],lean:.07,hip:26,head:-.05}};
POSE.dhanush={aR:[1.52,.04,0],aL:[1.62,2.93,-.1],hR:'grip',hL:'fist',lR:[.86,.8],lL:[.62,.02],lean:-.05,hip:20,head:.02};
POSE.nishana={...POSE.dhanush,aR:[.95,1.05,0],aL:[1.3,3.02,-.1],lR:[.5,.4],lL:[.4,0]};
// bow held by both hands of a pose: the string hand and the grip hand decide the draw
function bowPose(p,t,o={}){const G=tip(p.aR,1,68),N=tip(p.aL,-1,77),d=Math.hypot(G[0]-N[0],G[1]-N[1]),a=Math.atan2(G[1]-N[1],G[0]-N[0]);g.save();g.translate(p.hip||0,860);g.rotate(p.lean||0);g.translate(0,-860);g.translate(...G);g.rotate(a);dhanush(0,0,o.pull??Math.max(0,(d-150)/1.1),t,o.glow||0,o.arrow!==false);g.restore()}
const NUM=['eyeL','eyeR','happy','smile','open','wide','browIn','browOut','glow','lx','ly','teeth'];
const mixE=(a,b,u)=>{const o={};NUM.forEach(n=>{const d=n==='teeth'?1:0;o[n]=n==='teeth'?(u<.5?a:b)[n]??1:lerp(a[n]||0,b[n]||0,u)});return o};
const mixP=(a,b,u)=>{const L=(x,y)=>x.map((v,i)=>lerp(v,y[i],u)),h=u<.5?a:b;return{aR:L(a.aR,b.aR),aL:L(a.aL,b.aL),hR:h.hR,hL:h.hL,flute:h.flute,sR:L(a.sR||[1,1],b.sR||[1,1]),sL:L(a.sL||[1,1],b.sL||[1,1]),head:lerp(a.head||0,b.head||0,u),lean:lerp(a.lean||0,b.lean||0,u),hip:lerp(a.hip||0,b.hip||0,u),lR:L(a.lR,b.lR),lL:L(a.lL,b.lL)}};
// tip of the raised index finger in body units (for the chakra)
function tip(P,s,L=217){let x=0,y=0,a=0;const go=(r,l)=>{a-=r;x+=Math.sin(-a)*l;y+=Math.cos(a)*l};go(P[0],330);go(P[1],296);go(P[2],L);return[s*(252+x),188+y]}
// contact shadow, drawn straight on the ground before the lit character
function krishnaShadow(p){two(s=>{const q=s>0?p.lR:p.lL,x=(p.hip||0)+s*(116+680*Math.sin(q[0])+606*Math.sin(q[0]-q[1])),y=905+680*Math.cos(q[0])+606*Math.cos(q[0]-q[1])+118;g.save();g.translate(x,y);g.scale(1,.17);g.fillStyle=rg(0,0,230,[0,'rgba(20,6,16,.75)'],[.5,'rgba(20,6,16,.4)'],[1,'rgba(20,6,16,0)']);g.fillRect(-230,-230,460,460);g.restore()});}
const HS=.8;
function krishna(o){ // o: {t, exp, pose, turn, head, wind, z}
  const t=o.t||0,e={...o.exp,t,z:o.z||1,turn:o.turn||0},p=o.pose||POSE.khada,mud=o.yaw??p.yaw??0,SD=o.side||mud>=.72,BK=o.back&&o.fit==='vraj',D=p.low,dy=D?D.y:0,fo=D?D.f:1,b=D?0:Math.sin(t*1.55),W=o.wind??1,up=f=>{g.save();g.translate((p.hip||0),860+dy);g.rotate(p.lean||0);g.scale(1,fo);g.translate(0,-860);f();g.restore()};
  const bl=((t+.6)%3.7),blink=bl<.16?Math.abs(bl-.08)/.08:1;if(o.blink!==false){e.eyeL*=blink;e.eyeR*=blink}
  const V=o.fit==='vraj',N=n=>V&&SPR['v_'+n]?'v_'+n:n;
  // pitambar flying behind
  g.save();g.translate(p.hip||0,dy);if(D){g.translate(0,860);g.rotate(p.lean||0);g.scale(1,fo);g.translate(0,-860)}if(V)uttariyaBack(t,W);else{
  cloth([[-150,150],[-330,300],[-450,620],[-430,980],[-560,1330]],150,t,0,MT.cloth,{amt:W});cloth([[150,150],[330,280],[470,560],[520,900],[680,1200]],150,t,2.2,MT.cloth,{amt:W})}
  const head=f=>{g.save();g.translate(0,66-5*b);g.scale(1,1/fo);g.rotate((p.head||0)+(o.head||0)+.008*Math.sin(t*.9));g.scale(HS*(o.hsx||1),HS);g.translate(0,-40);f();g.restore()};
  g.restore();if(!SD&&!BK)up(()=>head(()=>LOCKS_BACK.forEach((L,i)=>lock(L,i?130:270,t,i*1.3,{amt:W}))));
  const leg=(s,f)=>{const q=s>0?p.lR:p.lL;g.save();g.translate(p.hip||0,0);g.scale(s,1);g.translate(96,905);g.rotate(-q[0]);f(q);g.restore()};
  // bent legs: every knee and ankle is a point on the ground plan, so planted feet never slide
  if(D){const bone=(s,f)=>{const K=s>0?D.kR:D.kL,A=s>0?D.nR:D.nL,H=[(p.hip||0)+s*96,905+dy];f(H,K,A)},mod=(s,H,K,A)=>Math.max(ss(cl((dy-16)/46)),ss(cl((Math.abs(Math.atan2(s*(K[0]-H[0]),K[1]-H[1])-Math.atan2(s*(A[0]-K[0]),A[1]-K[1]))-.16)*8))),part=(s,a,b,L,x,n,low)=>{g.save();g.translate(a[0],a[1]);g.scale(s,1);g.rotate(-Math.atan2(s*(b[0]-a[0]),b[1]-a[1]));g.scale(1,Math.hypot(b[0]-a[0],b[1]-a[1])/L);g.translate(x,0);if(low){g.beginPath();g.rect(-300,440,600,460);g.clip()}put(n);g.restore()};
    [1,-1].forEach(s=>bone(s,(H,K,A)=>{g.save();g.translate(A[0],A[1]);g.scale(s,s>0?D.ft:1);put(BK?'v_footB':'foot');g.restore();part(s,K,A,606,0,N('shin'),V&&mod(s,H,K,A)>=1)}));[1,-1].forEach(s=>bone(s,(H,K,A)=>{const v=mod(s,H,K,A);if(v<1)part(s,H,K,680,-8,N('thigh'));if(v>0&&V)taang(s,H,K,A,v)}))}else{
  two(s=>leg(s,q=>{g.translate(12,680);g.rotate(q[1]);g.save();g.translate(0,606);g.rotate((q[0]-q[1])*.8);put(BK?'v_footB':'foot');g.restore();put(N('shin'))}));
  // thigh cloth again over the greaves, then the front pleats
  two(s=>leg(s,()=>put(N('thigh'))));}
  g.save();g.translate(p.hip||0,dy);if(D){g.save();g.translate(0,850);g.scale(D.sk[0],D.sk[1]);g.translate(0,-850)}
  if(V)kachhani(t,W);else two(s=>cloth([[s*120,850],[s*190,1010],[s*206,1180],[s*250,1340]],84,t,2.6+s,V?MT.saf:MT.red,{amt:W*.7}));if(!V)cloth([[-26,860],[-40,1060],[-30,1300],[-52,1560]],150,t,.6,MT.red,{amt:W*.7});if(V)BK?cloth([[4,850],[10,1000],[2,1240],[8,1560]],118,t,1.7,MT.pit,{amt:W*.4}):cloth([[10,850],[16,1120],[6,1480],[14,1960]],150,t,1.7,MT.pit,{amt:W*.5,zari:1});else cloth([[34,860],[44,1080],[36,1300],[66,1440]],112,t,1.7,MT.cloth,{amt:W*.7});
  if(D)g.restore();g.save();g.translate(0,860);g.rotate(p.lean||0);g.scale(1+.004*b,(1+.006*b)*fo);g.translate(0,-860);put(BK?'v_torsoB':N('torso'));g.restore();put(BK?'v_beltB':N('belt'));g.restore();
  up(()=>{
  g.save();g.translate(0,-4*b);if(BK)put('v_neckB');else if(SD&&V){g.save();g.beginPath();[[-400,-400],[0,-400],[44,6],[400,14],[400,600],[-400,600]].forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.clip();put(N('neck'));g.restore()}else put(N('neck'));if(!BK)put(N('collar'));g.restore();let after=[];
  two(s=>{const A=s>0?p.aR:p.aL,h=s>0?p.hR:p.hL,sc=(s>0?p.sR:p.sL)||[1,1],R=armPic(V?'v':'k',A,sc);g.save();g.translate(0,-4*b);g.scale(s,1);g.translate(252,188);g.scale(1,1/fo);g.rotate(-.012*b);
    const hand=()=>{if(V)R.at(1,.90,()=>put('v_kada'));else R.at(1,0,()=>{g.scale(1,sc[1]);put('bracer')});R.at(1,1,()=>{g.rotate(-A[2]);g.scale(1.1,1.1);put('h_'+(BK&&h==='kani'?'kaniB':h==='play'?(Math.sin(t*(s>0?7.3:5.1)+s)>.1?'playA':'playB'):h))})},pl=()=>{if(V)return;g.save();g.rotate(-Math.min(A[0],1.5)*.55);g.scale(.98,.98);put('pauldron');g.restore()};
    R.full();if(!V||sc[0]>.7)R.at(0,V?.53:.71,()=>put(V?'v_band':'band'));
    if(p.flute||p.front===s){const M=g.getTransform();after.push(()=>{g.save();g.setTransform(M);R.fore();hand();g.restore()})}else if(A[1]>2.5){pl();R.fore();hand()}else{hand();pl()}
    g.restore()});
  if(V){g.save();g.translate(0,-4*b);vanmala(t,W,p,BK);g.restore();uttariyaFront(t,W)}
  if(BK)head(()=>peethSir(t,W,D?D.look||0:0));else if(SD)head(()=>{if(V){g.scale(o.side?1:lerp(.86,1,ss((mud-.72)/.28)),1);sideHeadV(t,W,e)}else sideHead(t,W,e)});else head(()=>sirMod(mud/.72,o.tilt||0,()=>{const T=(o.turn||0)*9;const K=o.look||LOOK;e.look=K;put(faceName(K.jaw));drawFace(e);
    g.save();g.translate(T*.4,0);[2,3,0,1].forEach(i=>lock(LOCKS_FRONT[i],i<2?88:74,t,i*2+.5,{amt:W*.8}));two(s=>{g.save();g.translate(s*158,-150);g.scale(.8,.8);g.rotate(.09*Math.sin(t*2.2+s));put(N('kundal'));g.restore();});
    (K.mor===1?[[.34,.94,26]]:[[-.5,.66,-40],[.5,.66,40],[0,.9,0]]).forEach(([a,s,x],i)=>{g.save();g.translate(x,-540);g.rotate(a+.035*W*Math.sin(t*1.9+i*1.4));g.scale(s,s);put('feather');g.restore()});
    put('hair');BANGS.forEach((L,i)=>lock(L,[26,18][i],t,i*1.9+3,{amt:W*.7,w:4.4}));if(K.curls)CURLS.forEach(([L,w],i)=>lock(L,w,t,i*1.3+1,{amt:W*.45,w:4.4}));put('mukut');if(V)two(s=>{g.save();g.translate(s*176,-206);g.scale(s*.86,.86);g.rotate(.05*Math.sin(t*1.7));put('karnikar');g.restore()});g.restore()}));
  if(p.flute){bansuri(t,p,(p.head||0)+(o.head||0)+.008*Math.sin(t*.9),b)}after.reverse().forEach(f=>f())
  });
}
