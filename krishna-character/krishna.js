// KRISHNA, original design: war-ready Shyam in lotus kavach, mor-mukut and pitambar.
// Units: chin = (0,0), y goes down, one head = 400, feet about y 2480. Rigid parts are painted once as sprites, then posed.
const MT={skin:{t:'#A09DBE',b:'#6A6697',s:'#38234E',l:'#F4BE98',r:'#FFD9B0'},gold:{t:'#F3AA3C',b:'#B9661E',s:'#5A2015',l:'#FFE79A',r:'#FFF3C4'},goldD:{t:'#C87A26',b:'#8A4517',s:'#43150F',l:'#F3BE62',r:'#FFE2A0'},
 cloth:{t:'#EDBE45',b:'#B97F24',s:'#6A3218',l:'#FFF0A8',r:'#FFF3C0'},red:{t:'#BE2C34',b:'#741527',s:'#360A1C',l:'#F58A68',r:'#FFC09A'},hair:{t:'#2C1C2E',b:'#1A1020',s:'#0C0712',l:'#8A5648',r:'#C98A62'}};
const RES=1.5,SPR={};
function sprite(name,x0,y0,x1,y1,f,res=RES){const c=mk(Math.ceil((x1-x0)*res),Math.ceil((y1-y0)*res));PX=res;on(c,()=>{g.scale(res,res);g.translate(-x0,-y0);f()});SPR[name]={c,x:x0,y:y0,w:x1-x0,h:y1-y0}}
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
const FACE=(()=>{const R=[[34,1],[64,-18],[104,-72],[128,-122],[139,-190],[144,-262],[136,-335],[96,-385]];return S([[0,6],...R,[0,-402],...mir(R).reverse()],true)})();
sprite('face',-200,-430,200,40,()=>{
  two(s=>{const E=S(mm(s,[[138,-232],[158,-246],[172,-228],[168,-188],[154,-152],[140,-146]]),true);paint(E,MT.skin,{k:.5,n:8,w:6});ink(S(mm(s,[[148,-224],[160,-222],[158,-190],[150,-172]])),1,4,'#3b2348',.8)});
  paint(FACE,MT.skin,{n:80,da:.075,w:8,fx:()=>{
    blob(S([[-150,-410],[150,-410],[150,-300],[90,-330],[0,-318],[-90,-330],[-150,-300]],true),16,'#3a2a60',.75);   // shadow of the hair
    blob(S([[-150,-260],[-118,-190],[-104,-120],[-60,-40],[-20,0],[-150,20]],true),18,'#3f2f6c',.62);                 // turned-away cheek
    two(s=>{blob(S(mm(s,[[22,-226],[60,-240],[112,-226],[120,-196],[70,-206],[30,-186],[14,-150],[12,-200]]),true),9,'#3d2d68',.55);blob(S(mm(s,[[44,-142],[92,-128],[108,-100],[74,-72],[52,-100]]),true),13,'#4a3a7c',.42);
      blob(arc(s*88,-138,30,15),12,'#D98878',.2)});
    blob(S([[0,-112],[22,-94],[0,-80],[-24,-94]],true),6,'#3d2b60',.6);blob(S([[-24,-46],[0,-38],[24,-46],[0,-30]],true),6,'#3d2b60',.55);
    blob(S([[2,-250],[9,-190],[12,-112],[2,-104],[-4,-190]],true),6,'#F3C6B0',.42);blob(arc(48,-300,46,20),16,'#FBCDAE',.5);blob(arc(96,-150,18,10,0,TAU,-.5),7,'#FFDCC0',.55);blob(arc(6,-18,18,7),6,'#F6C3A6',.5);
  }});
  // nose
  ink(S([[-8,-176],[-11,-140],[-15,-112]]),1,3.4,'#3a2148',1,.55);ink(S([[-19,-101],[-13,-96],[-7,-99]]),1,5,INK,.8);ink(S([[19,-101],[13,-96],[7,-99]]),1,5,INK,.8);ink(S([[-7,-91],[0,-88],[7,-91]]),1,3.2,INK,1,.8);
});
sprite('neck',-190,-120,190,230,()=>{const R=[[70,-110],[66,-30],[74,40],[104,90],[178,140],[178,220]];paint(S([...R,...mir(R).reverse()],true),MT.skin,{n:40,w:6,fx:()=>{blob(S([[-110,-120],[110,-120],[84,-40],[30,34],[0,46],[-34,34],[-90,-30]],true),13,'#2d2156',.85)}});
  two(s=>{ink(S(mm(s,[[58,-20],[40,50],[12,112]])),1,5,'#38204a',.9,.9);ink(S(mm(s,[[18,128],[70,112],[150,136]])),1,5,'#38204a',.9,.8)})});
function drawFace(o){ // live: eyes, brows, mouth, tilak
  const T=o.turn||0,dx=T*13;g.save();g.translate(dx,(o.nod||0)*8);
  two(s=>{const m=P=>mm(s,P),E=cl(s>0?o.eyeR:o.eyeL,0,1.15),c=(a,b)=>lerp(b,a,E),h=o.happy||0; // closed lid y
    const up=[[28,-180],[48,c(-203,-178+h*-16)],[76,c(-213,-174-h*27)],[101,c(-211,-178-h*22)],[121,c(-203,-190)]],lo=[[28,-180],[48,-173],[74,-170],[100,-178],[121,c(-203,-190)]];
    const U=S(m(up),false,2),Lw=S(m(E<.12?up:lo),false,2);
    if(E>.06){const W=[...U,...Lw.slice().reverse()];g.save();trace(W);g.clip();g.fillStyle='#EFE4E2';g.fillRect(-130,-240,260,90);
      const ix=s*71+(o.lx||0)*13,iy=-193+(o.ly||0)*9,G=o.glow||0;g.fillStyle='#150b24';g.beginPath();g.ellipse(ix,iy,23.5,26.5,0,0,TAU);g.fill();
      g.fillStyle=lg(0,iy-24,0,iy+24,[0,'#1d1c5c'],[.45,'#3f55c8'],[1,G>.3?'#FFD27A':'#8FC3FF']);g.beginPath();g.ellipse(ix,iy,20,23,0,0,TAU);g.fill();
      for(let i=0;i<22;i++){const a=i/22*TAU;g.strokeStyle=i%2?'rgba(190,220,255,.4)':'rgba(12,8,50,.45)';g.lineWidth=1.6;g.beginPath();g.moveTo(ix+10*Math.cos(a),iy+11*Math.sin(a));g.lineTo(ix+18*Math.cos(a),iy+21*Math.sin(a));g.stroke()}
      if(G){g.fillStyle=rg(ix,iy,22,[0,`rgba(255,236,170,${G})`],[1,`rgba(255,150,40,${.35*G})`]);g.beginPath();g.ellipse(ix,iy,20,23,0,0,TAU);g.fill()}
      g.fillStyle='#0b0616';g.beginPath();g.ellipse(ix,iy,8.5,10.5,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(ix+7,iy-9.5,5.8,6.6,0,0,TAU);g.fill();g.globalAlpha=.75;g.beginPath();g.arc(ix-8,iy+10,2.8,0,TAU);g.fill();g.globalAlpha=1;
      g.fillStyle=lg(0,-222,0,-190,[0,'rgba(40,20,70,.75)'],[1,'rgba(40,20,70,0)']);g.fillRect(-130,-230,260,46);g.restore();ink(Lw,1,3,'#30173a',.9);}
    ink(U,1,10,'#160a16',.55);ink(U.map(p=>[p[0],p[1]-2]),1,5,'#160a16',.8);
    const w0=up[4];ink(S(m([[w0[0]-14,w0[1]-(E>.5?7:-6)],[w0[0]+3,w0[1]-3],[w0[0]+9,w0[1]-7]]),false,2),1,5.5,'#160a16',1);
    
    ink(S(m([[42,c(-219,-204)],[72,c(-233,-212)],[106,c(-226,-206)]]),false,2),1,3,'#3a1f40',1,.8);
    // brow
    const bi=o.browIn||0,bo=o.browOut||0,B=[[20,-236-bi*17],[56,-252-bi*8-bo*4],[96,-261-bo*13],[136,-243-bo*10]];poly(tube(S(m(B),false,3),u=>lerp(19,4,Math.pow(u,1.2))*(u<.07?.6:1)),'#1a0e1a');ink(S(m(B.map(p=>[p[0],p[1]-3])),false,3),1,2,'#7a4a40',1,.7);
    if(bi<-.35){ink(S(m([[9,-226],[12,-246],[8,-262]]),false,2),1,3.2,'#3a1f40',1,-bi*.9)}
  });
  // mouth: open 0..1, smile -1..1, wide, teeth
  const op=o.open||0,sm=o.smile||0,w=34*(1+(o.wide||0)*.4)-op*5*(sm<=0?1:0),cy=-60,ky=cy-sm*9,mid=cy+sm*3.5;
  const top=[[-w,ky],[-w*.45,mid-3-op*4],[0,mid-1-op*3],[w*.45,mid-3-op*4],[w,ky]],bot=[[-w,ky],[-w*.6,mid+op*21],[0,mid+op*29],[w*.6,mid+op*21],[w,ky]];
  poly(S([[-w*.62,mid-3-op*3],[-10,mid-11-op*4],[0,mid-8-op*4],[10,mid-11-op*4],[w*.62,mid-3-op*3],[0,mid-1-op*3]],true,2),'#8d5a86',.55);
  poly(S([[-w*.55,mid+op*22+2],[0,mid+op*29+1],[w*.55,mid+op*22+2],[w*.34,mid+op*29+10],[0,mid+op*29+13],[-w*.34,mid+op*29+10]],true,2),'#a8688c',.6);
  if(op>.04){const M=[...S(top,false,2),...S(bot,false,2).reverse()];g.save();trace(M);g.clip();g.fillStyle='#3a0b1c';g.fillRect(-60,-100,120,90);g.fillStyle='#A83A48';g.beginPath();g.ellipse(0,mid+op*34,w*.62,op*15,0,0,TAU);g.fill();
    if(o.teeth!==0){g.fillStyle='#F6EDE6';g.beginPath();g.moveTo(-w,ky-6);g.lineTo(w,ky-6);g.quadraticCurveTo(0,2*(mid+(o.teeth>1?op*30:5+op*8))-ky+6,-w,ky-6);g.fill();if(o.teeth>1){g.strokeStyle='rgba(60,20,40,.55)';g.lineWidth=2;for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(i*8,mid-9);g.lineTo(i*8,mid+op*28);g.stroke()}g.beginPath();g.moveTo(-w,mid+op*11);g.lineTo(w,mid+op*11);g.stroke()}}g.restore();ink(S(bot,false,2),1,3.4,INK,.8)}
  ink(S(top,false,2),1,5,'#2a0e1c',.75);two(s=>ink(S([[s*(w+1),ky-4],[s*(w+4),ky],[s*(w+2),ky+4]],false,1.5),1,3,'#2a0e1c',1,.8));ink(S([[-12,-34],[0,-31],[12,-34]]),1,3,'#3a1f40',1,.5*(1-op));
  // glowing tilak: vaishnav U with a tulsi leaf
  const gl=.7+.3*Math.sin((o.t||0)*2.2),U=S([[-15,-322],[-15,-280],[-10,-262],[0,-255],[10,-262],[15,-280],[15,-322]],false,2);
  g.save();g.shadowColor='#FFC24A';g.shadowBlur=(16+16*(o.glow||0))*gl*(o.z||1);ink(U,1,7.5,'#FFF1BE',.25);poly(petal(0,-254,Math.PI/2,30,13),'#FFE08A');g.shadowBlur=0;g.restore();poly(petal(0,-318,Math.PI/2,42,11),'#D8342C');
  g.restore()}
// ===== HAIR =====
const lockP=(P,t,ph,amt=1)=>{const n=P.length;return P.map((p,i)=>{const u=i/(n-1),q=u*u*amt;return[p[0]+q*(26*Math.sin(t*1.7-u*2.6+ph)+10*Math.sin(t*3.1-u*4+ph*2)),p[1]+q*7*Math.sin(t*2.1+ph)]})};
function lock(P,w,t,ph,o={}){const C=S(lockP(P,t,ph,o.amt),false,8),wd=u=>w*Math.pow(Math.sin(Math.PI*(.2+.785*u)),.8)*(1-.25*u),T=tube(C,wd),n=C.length,[,y0,,y1]=box(T);
  g.save();trace(T);g.clip();g.fillStyle=lg(0,y0,0,y1,[0,'#170E18'],[.22,'#3B2430'],[.4,'#5A3838'],[.58,'#32202C'],[1,'#150C17']);g.fillRect(-600,y0-20,1200,y1-y0+40);
  for(let j=0;j<13;j++){const f=.05+j*.075+.03*(rnd(j+ph)-.5),L=[],a0=Math.floor(n*.3*rnd(j*3+ph)),a1=Math.ceil(n*(.65+.35*rnd(j*5+ph)));for(let i=a0;i<Math.min(a1,n);i++){const a=T[i],b=T[2*n-1-i];if(b)L.push([lerp(a[0],b[0],f),lerp(a[1],b[1],f)])}if(L.length>3)ink(L,1,2+3.4*rnd(j*7+ph),['#0D0710','#7A4E3C','#0D0710','#A8714A'][j%4],1,[.8,.42,.7,.36][j%4])}
  g.restore();ink(T.slice(2,n-1).map(p=>[p[0]+3,p[1]+2]),1,2.6,'#D99A62',1,.55);ink(T,1,o.w||4.6,'#160A12',.5)}
const HCAP=(()=>{const O=[[90,-452],[156,-404],[190,-326],[196,-246],[178,-172],[160,-150]],I=[[150,-206],[142,-262],[116,-312],[66,-342]];return S([[0,-466],...O,...I,[0,-352,1],...mir(I).reverse(),...mir(O).reverse()],true)})();
sprite('hair',-220,-560,220,-120,()=>{paint(S([[-70,-452],[-92,-490],[-70,-534],[0,-552],[70,-534],[92,-490],[70,-452]],true),MT.hair,{k:.7,n:0,w:6});
  paint(HCAP,MT.hair,{k:.8,n:0,w:7,fx:()=>{two(s=>{for(let i=0;i<30;i++){const u=i/29,a=[lerp(4,150,u),lerp(-352,-208,Math.pow(u,1.5))],b=[lerp(40,196,u),lerp(-460,-200,u)],m=[lerp(a[0],b[0],.5)+8,lerp(a[1],b[1],.5)-14*(1-u)];const P=S(mm(s,[a,m,b]));ink(P,1,3+5*rnd(i),i%3===0?'#0d0711':i%3===1?'#6e4338':'#A86E4C',1,i%3?.55*(.4+.6*rnd(i+4)):.8)}})}});
  ink(S([[0,-352],[-2,-400],[0,-460]]),1,5,'#0d0711',.6)});
const LOCKS_BACK=[[[0,-260],[-20,-80],[10,60],[-10,170]],[[-70,-260],[-90,-80],[-70,70],[-110,150],[-170,160]],[[70,-260],[90,-80],[72,70],[112,146],[172,152]],[[-130,-260],[-170,-100],[-150,50],[-190,130],[-262,132]],[[130,-260],[170,-100],[152,50],[194,126],[266,124]]];
const LOCKS_FRONT=[[[166,-290],[190,-190],[176,-90],[170,0],[204,58],[262,40]],[[-166,-290],[-190,-190],[-176,-90],[-172,4],[-208,66],[-268,46]],[[176,-250],[206,-150],[198,-60],[226,0],[280,-22]],[[-176,-250],[-206,-150],[-200,-56],[-230,8],[-286,-14]]];
const BANGS=[[[6,-350],[-62,-338],[-122,-286],[-150,-206],[-138,-120],[-164,-46]],[[-4,-352],[56,-344],[116,-298],[152,-222],[150,-150],[176,-92]],[[2,-352],[-34,-330],[-58,-286],[-56,-240],[-70,-214]]];
// ===== MOR-MUKUT =====
sprite('feather',-95,-330,95,20,()=>{ // one peacock feather, stem at 0,0, pointing up
  for(let i=0;i<150;i++){const u=i/149,y=-60-u*215,sd=i%2?1:-1,w=(28+62*Math.sin(Math.PI*Math.min(1,u*.8+.12)))*(.8+.3*rnd(i));ink(S([[0,y+14],[sd*w*.55,y-12],[sd*w,y-34-20*rnd(i+7)]],false,4),1,5,['#2E6B34','#6FA23A','#1E4F38','#B08A35'][i%4],1,.9)}
  ink([[0,18],[1,-60],[0,-150]],1,7,'#7A5A2A',.3);[[52,64,'#7A4A1C'],[44,55,'#C8923A'],[36,46,'#2F8C7C'],[27,35,'#1C62B4'],[16,22,'#141B52']].forEach(([a,b,c],i)=>{poly(arc(0,-196+i*2.4,a,b),c);});g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-13,-214,6,10,.5,0,TAU);g.fill();ink(arc(0,-196,52,64),1,3,'#2a1408',.3)},2);
sprite('mukut',-190,-600,190,-300,()=>{
  const R=[[60,-388],[118,-366],[164,-322]],R2=[[172,-360],[122,-414],[62,-440]];
  paint(S([[-60,-428,1],[-74,-486],[-34,-520],[0,-592,1],[34,-520],[74,-486],[60,-428,1],[0,-446]],true),MT.gold,{k:.6,n:16,w:7,fx:()=>{}});
  two(s=>{paint(S(mm(s,[[64,-438],[92,-498],[112,-540,1],[126,-486],[118,-416,1]]),true),MT.goldD,{k:.45,n:8,w:6});paint(S(mm(s,[[118,-416],[146,-458],[166,-488,1],[172,-432],[160,-378,1]]),true),MT.goldD,{k:.4,n:8,w:6})});
  paint(S([[0,-396],...R,[172,-332,1],[172,-360,1],...R2.slice(1),[0,-448],...mir(R2.slice(1)).reverse(),[-172,-360,1],[-172,-332,1],...mir(R).reverse()],true),MT.gold,{k:.6,n:20,w:7});
  emb(S([[-160,-352],[-116,-394],[-60,-416],[0,-424],[60,-416],[116,-394],[160,-352]].map(p=>[p[0],p[1]+22])),5);
  lotus(0,-452,62);gem(0,-470,15,'#1F56C4','#9FD0FF');two(s=>{gem(s*62,-412,9);gem(s*112,-388,8,'#1f8a5c','#B0FFD0');gem(s*150,-352,7);emb(spiral(s*98,-456,17,1.4,s>0?2.6:.5,s),4)});for(let i=-5;i<=5;i++)pearl(i*27,-396+Math.pow(Math.abs(i)/5,2)*62,5.5)});
sprite('kundal',-40,-10,40,110,()=>{emb(arc(0,12,10,12),5);paint(S([[0,22,1],[26,44],[30,70],[0,98,1],[-30,70],[-26,44]],true),MT.gold,{k:.35,n:8,w:5});gem(0,60,11,'#1F56C4','#9FD0FF');pearl(0,102,5)});
// ===== TORSO =====
const KAV=(()=>{const R=[[60,226],[122,176],[158,118],[232,130],[262,190],[250,290],[238,380],[214,470],[196,540],[110,572]];return S([[0,244],...R.slice(0,2),[158,118,1],[232,130,1],...R.slice(4,8),[196,540,1],[110,572],[0,632,1],[-110,572],[-196,540,1],...mir(R.slice(4,8)).reverse(),[-232,130,1],[-158,118,1],...mir(R.slice(0,2)).reverse()],true)})();
sprite('torso',-330,90,330,960,()=>{
  const R=[[90,96],[190,132],[272,176],[276,260],[244,380],[206,500],[176,620],[166,700],[172,790],[176,850]];
  paint(S([...R,...mir(R).reverse()],true),MT.skin,{n:90,w:8,fx:()=>{two(s=>{blob(S(mm(s,[[60,560],[150,540],[170,700],[120,760],[96,660]]),true),16,'#3c2c68',.6);blob(arc(s*46,640,30,24),10,'#D9A79C',.38);blob(arc(s*44,712,28,24),10,'#D9A79C',.3)})}});
  ink(S([[0,600],[2,680],[0,770]]),1,5,'#38204a',.9,.8);two(s=>{ink(S(mm(s,[[12,676],[48,684],[84,672]])),1,4.5,'#38204a',1,.8);ink(S(mm(s,[[12,744],[46,752],[80,740]])),1,4.5,'#38204a',1,.7);ink(S(mm(s,[[132,590],[112,680],[118,780]])),1,4.5,'#38204a',1,.7)});ink(arc(0,772,5,9),1,5,'#2a1238',.4);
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
sprite('uarm',-130,-110,130,400,()=>{paint(S([[-52,-60],[10,-78],[62,-40],[74,40],[70,130],[62,220],[56,320],[40,362],[-30,364],[-50,320],[-58,230],[-70,130],[-72,30]],true),MT.skin,{n:46,w:8,fx:()=>{blob(S([[-20,40],[34,60],[40,170],[4,230],[-24,140]],true),14,'#E4B2A2',.4)}});
  ink(S([[-40,150],[-18,210],[-30,270]]),1,4.5,'#38204a',1,.7);
  paint(S([[-70,196,1],[0,214],[68,192,1],[66,262,1],[0,282],[-66,264,1]],true),MT.gold,{k:.5,n:12,w:7});emb(S([[-68,206],[0,224],[66,202]]),5);emb(S([[-64,256],[0,274],[62,254]]),5);paint(petal(0,232,-Math.PI/2,64,46),MT.gold,{k:.35,n:6,w:6});gem(0,236,14);two(s=>gem(s*38,240-4,7,'#1f8a5c','#B0FFD0'))});
sprite('pauldron',-160,-140,190,170,()=>{ // two layers of petals over the shoulder
  paint(S([[-86,-20],[-40,-60],[40,-70],[112,-30],[146,50],[140,136,1],[96,112],[52,140,1],[14,112],[-26,130,1],[-56,70]],true),MT.goldD,{k:.7,n:26,w:8});
  paint(S([[-96,-34],[-52,-88],[30,-100],[100,-62],[132,14],[126,74,1],[80,52],[40,80,1],[2,54],[-40,70,1],[-72,24]],true),MT.gold,{k:.7,n:26,w:8});emb(S([[-84,-26],[-40,-72],[34,-82],[94,-44],[118,18]]),7);emb(spiral(24,-10,30,1.6,2.4,1),7);gem(24,-10,10);emb(S([[-56,40],[-20,20],[0,24]]),5)});
sprite('farm',-110,-60,110,350,()=>{paint(S([[-52,-30],[0,-46],[50,-30],[60,50],[52,150],[38,250],[32,306],[-32,306],[-40,250],[-54,150],[-62,50]],true),MT.skin,{n:36,w:8});
  paint(S([[-60,70,1],[0,44],[58,70,1],[54,160],[42,268,1],[0,284],[-42,268,1],[-56,160]],true),MT.gold,{k:.6,n:34,w:8,seed:5});emb(S([[-58,84],[0,58],[56,84]]),7);emb(S([[-43,258],[0,274],[43,258]]),7);lotus(0,196,50,MT.goldD);emb(S([[0,204],[0,226],[0,246]]),5);two(s=>emb(mm(s,spiral(22,116,17,1.4,.4,-1)),5));gem(0,180,10,'#1F56C4','#9FD0FF')});
// ===== HANDS =====
const fing=(P,w,sd=1)=>{const C=S(P,false,4),T=tube(C,u=>w*(u<.05?.8:u>.84?Math.sqrt(Math.max(.03,1-Math.pow((u-.84)/.16,2))):1-.16*u+.05*Math.cos(u*13)));paint(T,MT.skin,{k:.26,n:4,w:5,seed:sd});const e=C[C.length-4],d=C[C.length-9],a=Math.atan2(e[1]-d[1],e[0]-d[0]);return{e,a}};
const nail=f=>{g.save();g.translate(f.e[0],f.e[1]);g.rotate(f.a);g.fillStyle='#C98AA0';g.beginPath();g.ellipse(-2,0,8.5,6,0,0,TAU);g.fill();g.strokeStyle='#3a1c3c';g.lineWidth=2;g.stroke();g.fillStyle='rgba(255,240,230,.7)';g.beginPath();g.ellipse(0,-1.5,4,1.8,0,0,TAU);g.fill();g.restore()};
const wrist=()=>{paint(S([[-34,-6,1],[0,2],[34,-6,1],[34,14,1],[0,22],[-34,14,1]],true),MT.gold,{k:.25,n:4,w:5});for(let i=-2;i<=2;i++)pearl(i*13,9-Math.abs(i)*1.5,4)};
sprite('h_relax',-110,-20,110,260,()=>{nail(fing([[34,96],[42,130],[40,162],[30,184]],21,1));nail(fing([[14,102],[20,146],[15,184],[4,206]],24,2));nail(fing([[-8,102],[-6,150],[-13,190],[-24,210]],25,3));
  paint(S([[-32,-4],[-40,40],[-44,90],[-30,116],[8,120],[40,108],[46,60],[34,-4]],true),MT.skin,{k:.6,n:14,w:7});nail(fing([[-30,98],[-34,138],[-44,172],[-54,190]],24,4));nail(fing([[-34,30],[-60,66],[-66,108],[-58,138]],27,5));[[-6,60,-10,96],[12,60,12,98]].forEach(q=>ink([[q[0],q[1]],[(q[0]+q[2])/2+1,(q[1]+q[3])/2],[q[2],q[3]]],1,3,'#3f2a58',1,.6));wrist()},2);
sprite('h_open',-130,-20,130,280,()=>{fing([[-34,96],[-50,140],[-58,184],[-62,206]],22,1);fing([[-12,104],[-18,154],[-20,206],[-20,234]],25,2);fing([[12,104],[18,154],[22,204],[24,230]],25,3);fing([[34,94],[46,136],[56,176],[62,198]],22,4);
  paint(S([[-32,-4],[-42,40],[-48,92],[-34,114],[10,120],[42,108],[50,62],[34,-4]],true),MT.skin,{k:.6,n:14,w:7,fx:()=>blob(arc(2,64,24,28),12,'#E8A6A0',.5)});fing([[32,26],[64,56],[82,94],[92,124]],28,5);
  ink(S([[36,40],[14,58],[6,96]]),1,3.6,'#3f2450',1,.8);ink(S([[-40,78],[-10,68],[30,82]]),1,3.2,'#3f2450',1,.7);wrist()},2);
const fistB=()=>{paint(S([[-32,-4],[-48,34],[-50,84],[-30,104],[30,104],[50,82],[48,30],[32,-4]],true),MT.skin,{k:.6,n:12,w:7})};
sprite('h_fist',-110,-20,110,180,()=>{fistB();[[-34,22],[-12,25],[11,25],[33,21]].forEach(([x,w],i)=>paint(S([[x-w/2,64],[x-w/2+2,48],[x+w/2-2,48],[x+w/2,64],[x+w/2-1,112],[x,122],[x-w/2+1,112]],true),MT.skin,{k:.25,n:3,w:5.5,seed:i+2}));fing([[-44,40],[-34,76],[-6,94],[18,92]],26,7);wrist()},2);
sprite('h_index',-110,-20,110,280,()=>{nail(fing([[24,72],[27,130],[26,190],[25,232]],25,2));fistB();[[-34,22],[-12,24],[10,24]].forEach(([x,w],i)=>paint(S([[x-w/2,58],[x-w/2+2,44],[x+w/2-2,44],[x+w/2,58],[x+w/2-1,102],[x,112],[x-w/2+1,102]],true),MT.skin,{k:.25,n:3,w:5.5,seed:i+2}));fing([[42,36],[36,64],[12,80],[-12,82]],26,7);wrist()},2);
// ===== LEGS =====
sprite('thigh',-190,-110,190,800,()=>{paint(S([[-100,-90],[60,-96],[140,-40],[164,120],[160,300],[142,470],[150,600],[118,700],[40,730],[-44,724],[-104,690],[-112,590],[-96,450],[-112,250],[-112,40]],true),MT.cloth,{n:110,w:9,dir:1.4,fx:()=>{
  [[[120,-40],[60,200],[-20,420],[-80,600]],[[150,80],[100,300],[30,520],[-30,690]],[[158,260],[130,440],[80,600],[40,712]],[[40,-80],[-10,120],[-70,300],[-100,420]],[[-40,-80],[-70,40],[-104,160]]].forEach((P,i)=>{const L=S(P);blob(tube(L,u=>34*Math.sin(Math.PI*u)+2),9,'#5a2814',.6);blob(tube(L.map(p=>[p[0]+20,p[1]]),u=>16*Math.sin(Math.PI*u)+1),6,'#FFF0A0',.55);ink(L,1,5,'#4a1d10',1,.85)});
  }});ink(S([[-104,664],[0,700],[128,650]]),1,6,'#4a1d10',.8);two(s=>emb(S([[-106,690],[-30,722],[50,726],[120,700]]),s>0?12:1))},1);
sprite('shin',-130,-80,150,700,()=>{paint(S([[-70,-60],[70,-60],[86,60],[92,180],[70,340],[50,520],[48,610],[-44,610],[-48,520],[-62,340],[-78,180],[-76,50]],true),MT.skin,{n:46,w:8});
  paint(S([[-70,50,1],[4,-30,1],[80,50,1],[86,190],[66,350],[50,500,1],[0,526],[-46,500,1],[-58,350],[-76,190]],true),MT.goldD,{n:60,w:9,seed:4});emb(S([[-62,64],[4,-6],[74,64]]),9);emb(S([[-46,484],[0,510],[50,484]]),9);emb(S([[4,40],[4,240],[2,470]]),6);lotus(4,150,56);gem(4,136,12);two(s=>{emb(S([[4+s*20,250],[4+s*44,290],[4+s*34,340]]),6);emb(spiral(4+s*28,376,17,1.4,s>0?0:3.14,s),5)});
  emb(S([[-46,570],[0,590],[48,570]]),10);for(let i=-3;i<=3;i++)pearl(i*14,588-Math.abs(i)*3,6)},1);
sprite('foot',-120,-60,190,150,()=>{paint(S([[-46,-50],[46,-50],[60,0],[80,56],[98,104],[84,128],[20,136],[-36,134],[-50,104],[-50,40]],true),MT.skin,{k:.8,n:20,w:8});[[92,112,11,11],[72,121,12,12],[49,128,13,13],[24,132,14,14],[-12,133,21,18]].forEach(([x,y,a,b],i)=>{paint(arc(x,y,a,b),MT.skin,{k:.2,n:0,w:5});g.fillStyle='#C98AA0';g.beginPath();g.ellipse(x,y+3,a*.5,b*.42,0,0,TAU);g.fill()})},1);
// ===== CLOTH, live =====
function cloth(L,w,t,ph,M,o={}){const C=S(L.map((p,i)=>{const u=i/(L.length-1),q=u*(o.amt||1);return[p[0]+q*(40*Math.sin(t*1.5-u*3+ph)+16*Math.sin(t*2.9-u*5+ph)),p[1]+q*16*Math.sin(t*1.9-u*2+ph)]}),false,10),n=C.length,T=tube(C,u=>w*(.62+.62*u+.16*Math.sin(u*8+t*1.4+ph))*(u>.78?Math.sqrt(1-(u-.78)/.22*.93):1)),[x0,y0,x1,y1]=box(T);
  g.save();trace(T);g.clip();g.fillStyle=lg(x0,y0,x1,y1,[0,M.t],[1,M.b]);g.fillRect(x0,y0,x1-x0,y1-y0);
  const along=(f,a,b)=>{const L2=[];for(let i=Math.floor(a*n);i<b*n;i++){const u=i/n,q=cl(f+.07*Math.sin(u*7+t*1.2+f*9)),A=T[i],B=T[2*n-1-i];if(B)L2.push([lerp(A[0],B[0],q),lerp(A[1],B[1],q)])}return L2};
  for(let j=0;j<9;j++){const f=.04+j*.115,a=.35*rnd(j+ph),b=.6+.4*rnd(j*3+ph),L2=along(f,a,b);if(L2.length<4)continue;[.3,.19,.1].forEach(q=>ink(L2,1,w*q,M.s,1,.16));ink(L2.map(p=>[p[0]+w*.075,p[1]]),1,w*.06,M.l,1,.42);ink(L2,1,3,INK,1,.55)}
  g.restore();[T.slice(1,n),T.slice(n,2*n-1)].forEach(e=>{ink(e,1,11,'#8a4a18',.2);ink(e,1,6,'#F9DC86',.3)});ink(T,1,4.6,INK,.4)}
// ===== CHAKRA =====
sprite('chakra',-230,-230,230,230,()=>{for(let i=0;i<24;i++){const a=i/24*TAU;g.save();g.rotate(a);paint(S([[-22,-150],[0,-222,1],[26,-146]],true),MT.gold,{k:.2,n:0,w:4});g.restore()}
  const ring=(R,r,M)=>{g.save();g.fillStyle=rg(0,0,R,[r/R,M.b],[(r/R+1)/2,M.l],[1,M.b]);g.beginPath();g.arc(0,0,R,0,TAU);g.arc(0,0,r,0,TAU,true);g.fill();g.restore();ink(arc(0,0,R),1,5,INK,.1);ink(arc(0,0,r),1,5,INK,.1)};ring(164,118,MT.gold);for(let i=0;i<8;i++){g.save();g.rotate(i/8*TAU);paint(petal(30,0,0,92,34),MT.goldD,{k:.3,n:0,w:5});gem(140,0,9);g.restore()}ring(44,18,MT.gold);gem(0,0,16,'#1F56C4','#9FD0FF')},1.5);
function chakra(x,y,s,t,a=1){if(a<=0)return;g.save();g.translate(x,y);g.scale(s,s*.97);g.globalAlpha*=a;g.globalCompositeOperation='lighter';g.fillStyle=rg(0,0,520,[0,'rgba(255,214,120,.75)'],[.35,'rgba(255,150,50,.35)'],[1,'rgba(255,110,30,0)']);g.fillRect(-520,-520,1040,1040);for(let i=0;i<14;i++){g.save();g.rotate(i/14*TAU-t*1.4+rnd(i));g.fillStyle=lg(180,0,430+80*rnd(i+3),0,[0,'rgba(255,230,160,.55)'],[1,'rgba(255,180,80,0)']);g.beginPath();g.moveTo(180,-7);g.lineTo(510,0);g.lineTo(180,7);g.fill();g.restore()}
  g.globalCompositeOperation='source-over';for(let i=2;i>=0;i--){g.save();g.rotate(t*9-i*.1);if(i)g.globalAlpha*=.28;put('chakra');g.restore()}g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,240,190,.7)';g.lineWidth=6;g.beginPath();g.arc(0,0,206,t*14,t*14+4.4);g.stroke();g.restore()}

// ===== EXPRESSIONS and POSES =====
const EXP={shaant:{eyeL:.62,eyeR:.62,smile:.35},muskaan:{eyeL:.85,eyeR:.85,smile:.95,wide:.35,browIn:.45,browOut:.15},hansi:{eyeL:0,eyeR:0,happy:1,smile:1,open:.55,wide:.6,browIn:1.0,browOut:.1},krodh:{eyeL:.72,eyeR:.72,smile:-.4,browIn:-.95,browOut:.35,glow:.75},garjan:{eyeL:.95,eyeR:.95,smile:-.3,open:.85,wide:.45,teeth:2,browIn:-1.1,browOut:.5,glow:1},hairaan:{eyeL:1.13,eyeR:1.13,smile:-.1,open:.5,teeth:0,wide:-.35,browIn:.8,browOut:.8},dhyan:{eyeL:0,eyeR:0,smile:.25},karuna:{eyeL:.66,eyeR:.66,smile:-.15,browIn:.8,browOut:-.45,ly:.3}};
const POSE={khada:{aR:[.2,.16,0],aL:[.26,.1,0],hR:'relax',hL:'relax',lR:[.13,.05],lL:[.08,-.02],lean:.015,hip:8},abhay:{aR:[.42,2.35,.1],aL:[.24,.2,0],hR:'open',hL:'relax',lR:[.1,-.02],lL:[.15,.06],lean:-.015,hip:-8},chakra:{aR:[1.05,1.92,.08],aL:[.36,.25,0],hR:'index',hL:'fist',head:.03,lR:[.24,.1],lL:[.2,-.02],lean:-.03,hip:-12},yuddh:{aR:[.62,1.0,0],aL:[.75,.35,0],hR:'fist',hL:'fist',lR:[.5,.42],lL:[.34,-.04],lean:.07,hip:26,head:-.05}};
const NUM=['eyeL','eyeR','happy','smile','open','wide','browIn','browOut','glow','lx','ly','teeth'];
const mixE=(a,b,u)=>{const o={};NUM.forEach(n=>{const d=n==='teeth'?1:0;o[n]=n==='teeth'?(u<.5?a:b)[n]??1:lerp(a[n]||0,b[n]||0,u)});return o};
const mixP=(a,b,u)=>{const L=(x,y)=>x.map((v,i)=>lerp(v,y[i],u)),h=u<.5?a:b;return{aR:L(a.aR,b.aR),aL:L(a.aL,b.aL),hR:h.hR,hL:h.hL,head:lerp(a.head||0,b.head||0,u),lean:lerp(a.lean||0,b.lean||0,u),hip:lerp(a.hip||0,b.hip||0,u),lR:L(a.lR,b.lR),lL:L(a.lL,b.lL)}};
// tip of the raised index finger in body units (for the chakra)
function tip(P,s,L=232){let x=0,y=0,a=0;const go=(r,l)=>{a-=r;x+=Math.sin(-a)*l;y+=Math.cos(a)*l};go(P[0],330);go(P[1],296);go(P[2],L);return[s*(252+x),188+y]}
// contact shadow, drawn straight on the ground before the lit character
function krishnaShadow(p){two(s=>{const q=s>0?p.lR:p.lL,x=(p.hip||0)+s*(116+680*Math.sin(q[0])+606*Math.sin(q[0]-q[1])),y=905+680*Math.cos(q[0])+606*Math.cos(q[0]-q[1])+118;g.save();g.translate(x,y);g.scale(1,.17);g.fillStyle=rg(0,0,230,[0,'rgba(20,6,16,.75)'],[.5,'rgba(20,6,16,.4)'],[1,'rgba(20,6,16,0)']);g.fillRect(-230,-230,460,460);g.restore()});}
function krishna(o){ // o: {t, exp, pose, turn, head, wind, z}
  const t=o.t||0,e={...o.exp,t,z:o.z||1,turn:o.turn||0},p=o.pose||POSE.khada,b=Math.sin(t*1.55),W=o.wind??1,up=f=>{g.save();g.translate((p.hip||0),860);g.rotate(p.lean||0);g.translate(0,-860);f();g.restore()};
  const bl=((t+.6)%3.7),blink=bl<.16?Math.abs(bl-.08)/.08:1;if(o.blink!==false){e.eyeL*=blink;e.eyeR*=blink}
  // pitambar flying behind
  g.save();g.translate(p.hip||0,0);
  cloth([[-150,150],[-330,300],[-450,620],[-430,980],[-560,1330]],150,t,0,MT.cloth,{amt:W});cloth([[150,150],[330,280],[470,560],[520,900],[680,1200]],150,t,2.2,MT.cloth,{amt:W});
  const head=f=>{g.save();g.translate(0,40-5*b);g.rotate((p.head||0)+(o.head||0)+.008*Math.sin(t*.9));g.translate(0,-40);f();g.restore()};
  g.restore();up(()=>head(()=>LOCKS_BACK.forEach((L,i)=>lock(L,i?112:250,t,i*1.3,{amt:W}))));
  const leg=(s,f)=>{const q=s>0?p.lR:p.lL;g.save();g.translate(p.hip||0,0);g.scale(s,1);g.translate(104,905);g.rotate(-q[0]);f(q);g.restore()};
  two(s=>leg(s,q=>{g.translate(12,680);g.rotate(q[1]);g.save();g.translate(0,606);g.rotate((q[0]-q[1])*.8);put('foot');g.restore();put('shin')}));
  // thigh cloth again over the greaves, then the front pleats
  two(s=>leg(s,()=>put('thigh')));g.save();g.translate(p.hip||0,0);
  cloth([[-26,860],[-40,1060],[-30,1280],[-52,1500]],120,t,.6,MT.red,{amt:W*.7});cloth([[34,860],[44,1080],[36,1300],[60,1420]],96,t,1.7,MT.cloth,{amt:W*.7});
  g.save();g.translate(0,860);g.rotate(p.lean||0);g.scale(1+.004*b,1+.006*b);g.translate(0,-860);put('torso');g.restore();put('belt');g.restore();
  up(()=>{
  g.save();g.translate(0,-4*b);put('neck');put('collar');g.restore();
  two(s=>{const A=s>0?p.aR:p.aL,h=s>0?p.hR:p.hL;g.save();g.translate(0,-4*b);g.scale(s,1);g.translate(252,188);g.save();g.rotate(-A[0]-.012*b);
    const up=A[1]>1.4;const fore=()=>{g.save();g.translate(0,330);g.rotate(-A[1]-.014*b);g.save();g.translate(0,296);g.rotate(-A[2]);put('h_'+h);g.restore();put('farm');g.restore()};put('uarm');fore();g.restore();
    g.rotate(-A[0]*.55);put('pauldron');g.restore()});
  head(()=>{const T=(o.turn||0)*7;put('face');drawFace(e);
    g.save();g.translate(T*.4,0);[2,3,0,1].forEach(i=>lock(LOCKS_FRONT[i],i<2?70:62,t,i*2+.5,{amt:W*.8}));two(s=>{g.save();g.translate(s*139,-142);g.rotate(.09*Math.sin(t*2.2+s));put('kundal');g.restore()});
    [[-.42,.8,-74],[.42,.8,74],[0,1.06,0]].forEach(([a,s,x],i)=>{g.save();g.translate(x,-500);g.rotate(a+.035*W*Math.sin(t*1.9+i*1.4));g.scale(s,s);put('feather');g.restore()});
    put('hair');BANGS.forEach((L,i)=>lock(L,[44,38,22][i],t,i*1.9+3,{amt:W*.55,w:5}));put('mukut');g.restore()});
  });
}
