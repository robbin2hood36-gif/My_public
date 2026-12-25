// Poshak follows Bhagavata Purana 10.21.5 (peacock feather, karnikara flowers on the ears, gold-yellow garment, vaijayanti garland)
// and the Braj kachhani (short layered cloth tied over the pitambar).
// VRAJ outfit: no armour. Bare chest, vanmala, pearl necklace, saffron uttariya, pitambar, flute. Use krishna({fit:'vraj', ...}).
MT.saf={t:'#D8542E',b:'#8E2A24',s:'#46121C',l:'#FFB070',r:'#FFD7A0'};MT.leaf={t:'#7FA63A',b:'#3F6A2C',s:'#1D3320',l:'#D6E87A',r:'#F0F5A8'};
MT.mari={t:'#F7A12C',b:'#D2631A',s:'#6E2410',l:'#FFE27A',r:'#FFF0B0'};MT.jas={t:'#FFF4E2',b:'#E6C9BE',s:'#8A6074',l:'#FFFFFF',r:'#FFFFFF'};MT.rose={t:'#E0486A',b:'#9A2148',s:'#4A0E2A',l:'#FF9DAE',r:'#FFC8C8'};MT.wood={t:'#D9A04A',b:'#96591F',s:'#4A2310',l:'#FFE39A',r:'#FFF0BE'};
MT.pit={t:'#FFD04A',b:'#E0982A',s:'#8C4418',l:'#FFF6BE',r:'#FFF8D0'};MT.mor={t:'#2E9A8A',b:'#145260',s:'#0B2440',l:'#8FE6C4',r:'#C8FFE4'};MT.neel={t:'#5B74E0',b:'#2E3A9A',s:'#151A55',l:'#B8C8FF',r:'#DCE4FF'};
// small woven gold flower
const buti=(x,y,r,c='#FFE08A',d='#8C3A1A')=>{for(let i=0;i<5;i++){const a=i/5*TAU-1.57;g.fillStyle=c;g.beginPath();g.ellipse(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.46,r*.27,a,0,TAU);g.fill()}g.fillStyle=d;g.beginPath();g.arc(x,y,r*.24,0,TAU);g.fill()};
// woven border along a line: two gold lines with flowers between
const zari=(C,w,c='#A82440')=>{ink(C,1,w,c,.06);ink(C,1,w*.72,'#7A1630',.06,.5);two(s=>{const T=C.map((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(C.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0]-(b[1]-a[1])/d*s*w*.5,p[1]+(b[0]-a[0])/d*s*w*.5]});emb(T,w*.16)});let d=0;for(let i=1;i<C.length;i++){d+=Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]);if(d>w*.95){d=0;buti(C[i][0],C[i][1],w*.27)}}};
// kachhani: one side panel per layer, pivot at the waist
const kPanel=(n,M,L,W,bc,sd)=>sprite(n,-70,-50,W+130,L+90,()=>{const P=S([[-24,0,1],[96,8],[190,-14,1],[238,90],[W*.94,L*.62],[W+34,L*.88,1],[W*.74,L*.97],[W*.42,L],[30,L*.93,1],[4,L*.5]],true),F=[.06,.24,.42,.6,.78,.93].map(u=>S([[lerp(-10,184,u),0],[lerp(0,232,u),L*.34],[lerp(16,W*.98,u),L*.7],[lerp(32,W+22,u),L*(.94+.05*Math.sin(Math.PI*u))]]));
  paint(P,M,{n:70,w:8,dir:1.3,da:.12,seed:sd,fx:()=>{F.forEach((q,i)=>{blob(tube(q.map(p=>[p[0]-13,p[1]]),u=>16+34*u),7,M.s,.62);blob(tube(q.map(p=>[p[0]+15,p[1]]),u=>6+16*u),4,M.l,.5)});for(let r=0;r<4;r++)for(let i=0;i<6;i++){const u=(i+.5+(r%2)*.5)/6.4,v=.2+r*.17,x=lerp(lerp(-8,190,u),lerp(24,W+10,u),v),y=v*L;buti(x,y,8.5)}
    const H=S([[30,L*.93-24],[W*.42,L-26],[W*.74,L*.97-26],[W+30,L*.88-24]]);zari(H,34,bc)}});F.forEach(q=>ink(q,1,4.4,M.s,.85,.8));
  const E=S([[30,L*.93],[W*.42,L],[W*.74,L*.97],[W+34,L*.88]]);let d=0;for(let i=1;i<E.length;i++){d+=Math.hypot(E[i][0]-E[i-1][0],E[i][1]-E[i-1][1]);if(d>17){d=0;pearl(E[i][0],E[i][1]+9,4)}}},1.5);
kPanel('kach1',MT.mor,560,330,'#A82440',3);kPanel('kach2',MT.saf,390,286,'#1B5E66',5);
function kachhani(t,W){['kach1','kach2'].forEach((n,j)=>two(s=>{g.save();g.translate(s*8,838);g.scale(s,1);g.rotate(-.02-.028*W*Math.sin(t*1.5+j*.7+s));g.transform(1,0,.03*W*Math.sin(t*1.9+j+s),1,0,0);put(n);g.restore()}))}
// karnikara flower worn on the ear, makara (sea creature) earring, blue aparajita
sprite('karnikar',-50,-50,50,60,()=>{const Y={t:'#FFE257',b:'#F0A020',s:'#8A4A12',l:'#FFFAC0',r:'#FFFCE0'};[[.5,30],[1.3,26]].forEach(([a,L])=>paint(petal(0,8,a,L+18,20),MT.leaf,{k:.2,n:2,w:3.4}));for(let i=0;i<6;i++)paint(petal(0,0,i/6*TAU-.5,41,25),Y,{k:.2,n:2,w:3.6});for(let i=0;i<9;i++){const a=i/9*TAU;ink([[0,0],[Math.cos(a)*7,Math.sin(a)*7],[Math.cos(a)*14,Math.sin(a)*14]],1,2.4,'#B8431C',.4)}gem(0,0,5,'#D8542E')},2.6);
sprite('v_kundal',-52,-16,52,130,()=>{emb(arc(0,4,8,10),5);const C=S([[16,22],[-18,24],[-36,50],[-28,82],[2,94],[28,78],[30,54]],false,3);paint(tube(C,u=>lerp(13,25,Math.sin(Math.PI*cl(u*.62+.18)))),MT.gold,{k:.35,n:10,w:5});for(let i=1;i<9;i++){const p=C[Math.floor(i/10*C.length)];g.strokeStyle='#5A2015';g.lineWidth=2;g.beginPath();g.arc(p[0],p[1],6,.4,2.6);g.stroke()}
  paint(S([[18,64,1],[24,42],[38,34,1],[42,48],[50,58,1],[36,64],[30,72,1]],true),MT.gold,{k:.25,n:3,w:4});paint(S([[18,20,1],[34,8],[40,22,1],[30,30]],true),MT.goldD,{k:.2,n:2,w:4});gem(31,50,4.2,'#C8202E');gem(-31,62,6.5,'#1F56C4','#9FD0FF');gem(-6,92,5,'#1f8a5c','#B0FFD0');pearl(0,112,6.5)},2.6);
sprite('neelpushp',-30,-30,30,30,()=>{for(let i=0;i<5;i++)paint(petal(0,0,i/5*TAU+.3,27,22),MT.neel,{k:.14,n:1,w:2.4});pearl(0,0,4)},2.4);
sprite('v_torso',-330,60,330,960,()=>{
  const R=[[90,84],[190,124],[272,166],[284,250],[256,370],[212,490],[180,600],[166,690],[170,780],[182,850]];
  paint(S([...R,...mir(R).reverse()],true),MT.skin,{n:90,w:8,fx:()=>{
    two(s=>{const m=P=>S(mm(s,P),true);
      blob(m([[8,392],[90,424],[176,404],[232,330],[246,372],[190,452],[90,466],[8,430]]),11,'#3E2550',.55);         // under the chest
      blob(m([[26,214],[110,196],[206,226],[214,310],[150,378],[60,384],[22,330]]),16,'#FFC9A0',.42);               // chest light
      blob(m([[170,440],[214,470],[180,700],[150,850],[126,760],[130,600]]),11,'#3E2550',.5);
      [[42,560,30,26],[40,628,28,26],[36,700,26,30]].forEach(([x,y,a,b],i)=>{blob(arc(s*x,y+b*.8,a,b*.5),8,'#3E2550',.32);blob(arc(s*x-3,y-4,a*.8,b*.6),8,'#FFC9A0',.34)});
      blob(m([[170,780],[100,806],[50,860],[190,870]]),8,'#3E2550',.5)});
    blob(S([[-9,230],[9,230],[7,400],[-7,400]],true),6,'#3E2550',.45)}});
  ink(S([[0,250],[2,320],[0,396]]),1,4,'#38204a',1,.55);ink(S([[0,470],[2,600],[0,752]]),1,4,'#38204a',1,.6);
  two(s=>{ink(S(mm(s,[[14,404],[86,428],[166,410],[222,346]])),1,5,'#38204a',1,.8);ink(S(mm(s,[[196,470],[168,560],[148,650]])),1,4,'#38204a',1,.55);ink(S(mm(s,[[14,592],[44,598],[70,590]])),1,3.4,'#38204a',1,.45);ink(S(mm(s,[[14,662],[42,668],[66,660]])),1,3.4,'#38204a',1,.45);hatch([s*226,360],[s*190,470],7,-s*18,18,2.4,.32)});
  ink(arc(0,772,5,9),1,5,'#2a1238',.4)});
sprite('v_collar',-200,10,200,330,()=>{const N=(P,r,f)=>{const C=S(P);let d=0;for(let i=1;i<C.length;i++){d+=Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]);if(d>r*2.5){d=0;f(C[i][0],C[i][1])}}};
  emb(S([[-122,72],[-94,120],[-46,152],[0,162],[46,152],[94,120],[122,72]]),8);[-3,-2,-1,1,2,3].forEach(i=>{const x=i*24,y=166-Math.abs(i)*Math.abs(i)*4.4;paint(petal(x,y,Math.PI/2-i*.12,30,18),MT.gold,{k:.2,n:2,w:3.5});pearl(x,y+32,3.6)});
  N([[-150,86],[-122,170],[-60,238],[0,262],[60,238],[122,170],[150,86]],6.4,(x,y)=>pearl(x,y,5.6));paint(petal(0,254,Math.PI/2,62,50),MT.gold,{k:.3,n:5,w:5});gem(0,282,14,'#1F56C4','#9FD0FF');gem(0,176,8)});
sprite('v_belt',-250,720,250,1010,()=>{paint(S([[-186,764,1],[-100,794],[0,804],[100,794],[186,764,1],[206,850,1],[108,888],[0,900],[-108,888],[-206,850,1]],true),MT.saf,{k:.7,n:30,w:8,dir:.12,fx:()=>[[-190,790,820],[-196,812,846],[-202,836,872]].forEach(([x,y,Y])=>blob(tube(S([[x,y],[-90,Y],[0,Y+10],[90,Y],[-x,y]]),u=>12*Math.sin(Math.PI*u)+3),4,'#46121C',.6))});
  [[-190,786,816],[-198,820,852]].forEach(([x,y,Y])=>ink(S([[x,y],[-96,Y],[0,Y+10],[96,Y],[-x,y]]),1,4.5,'#3a0a18',.8,.85));
  const C=S([[-202,842],[-108,878],[0,892],[108,878],[202,842]]);emb(C,7);for(let i=8;i<C.length;i+=16){const[x,y]=C[i];pearl(x,y+12,5)}
  two(s=>[[18,96,34],[96,186,30]].forEach(([a,b,d])=>{const Q=S([[s*a,888-a*.18],[s*(a+b)/2,888+d-(a+b)*.09],[s*b,886-b*.2]]);let q=0;for(let i=0;i<Q.length;i+=4)pearl(Q[i][0],Q[i][1],3.6);gem(s*a,890-a*.18,7,'#C8202E')}));paint(arc(0,850,38,34),MT.gold,{k:.4,n:8,w:6});lotus(0,866,30,MT.goldD);gem(0,850,11,'#1F56C4','#9FD0FF');
  paint(S([[70,806],[116,790],[150,812],[144,856],[104,870],[70,850]],true),MT.saf,{k:.5,n:10,w:7});ink(S([[84,812],[104,834],[100,860]]),1,4,'#3a0a18',.8);ink(S([[116,800],[118,830],[132,856]]),1,4,'#3a0a18',.8)});
sprite('v_uarm',-130,-120,130,400,()=>{const P=S([[-52,-60],[10,-78],[64,-44],[80,30],[76,110],[66,178],[70,240],[60,312],[42,364],[-34,366],[-52,312],[-64,240],[-60,172],[-72,104],[-72,30]],true);
  paint(P,MT.skin,{n:46,w:0,fx:()=>{blob(S([[-6,120],[34,170],[36,260],[8,316],[-20,230]],true),12,'#FFC9A0',.42);blob(S([[-64,290],[-20,330],[36,340],[64,300],[56,380],[-56,380]],true),11,'#3E2550',.35)}});
  ink(S([[4,-79],[36,-68],[64,-44],[80,30],[76,110],[66,178],[70,240],[60,312],[44,360]]),1,6.5,INK,.5);ink(S([[-70,84],[-70,110],[-60,172],[-64,240],[-52,312],[-36,360]]),1,6.5,INK,.5);ink(S([[34,180],[42,234],[32,292]]),1,3.6,'#43264e',1,.5);
  [[0,120],[-14,136],[14,136],[0,152],[-26,150],[26,150],[0,104]].forEach(([x,y],i)=>{g.fillStyle='rgba(255,240,214,.85)';g.beginPath();g.arc(x,y,i<1?5:3.4,0,TAU);g.fill()});ink(S([[-34,172],[-14,164],[0,174],[14,164],[34,172]]),1,4,'#FFF0D6',.5,.85);
  paint(S([[-64,204,1],[0,220],[68,200,1],[68,232,1],[0,252],[-64,236,1]],true),MT.gold,{k:.3,n:8,w:6});for(let i=-2;i<=2;i++)pearl(i*24,260-Math.abs(i)*5,5);paint(petal(0,232,-Math.PI/2,46,34),MT.gold,{k:.3,n:4,w:5});gem(0,226,9);
  g.globalCompositeOperation='destination-out';g.fillStyle=rg(-104,-30,124,[0,'#000'],[.5,'#000'],[1,'rgba(0,0,0,0)']);g.fillRect(-130,-120,260,240)});
sprite('v_farm',-110,-60,110,350,()=>{const P=S([[-50,-30],[0,-44],[48,-30],[62,40],[58,120],[42,220],[33,306],[-32,306],[-40,220],[-56,130],[-62,50]],true);paint(P,MT.skin,{n:36,w:7,fx:()=>{blob(S([[-10,20],[26,60],[20,180],[0,240],[-14,120]],true),10,'#FFC9A0',.4)}});ink(S([[24,30],[32,90],[20,170]]),1,3.4,'#43264e',1,.45);
  paint(S([[-36,258,1],[0,268],[37,258,1],[36,282,1],[0,292],[-35,282,1]],true),MT.gold,{k:.25,n:4,w:5});gem(0,277,6,'#1f8a5c','#B0FFD0')});
sprite('v_neck',-210,-120,210,230,()=>{put('neck');g.globalCompositeOperation='destination-out';g.fillStyle=lg(0,126,0,204,[0,'rgba(0,0,0,0)'],[1,'#000']);g.fillRect(-210,126,420,120)});
sprite('v_thigh',-190,-150,270,820,()=>{const o=MT.cloth;MT.cloth=MT.pit;thighP();MT.cloth=o;g.globalCompositeOperation='destination-out';g.fillStyle=lg(0,560,0,672,[0,'rgba(0,0,0,0)'],[1,'#000']);g.fillRect(-190,560,460,270)},1);
sprite('v_shin',-130,-170,200,700,()=>{paint(S([[-70,-60],[70,-60],[84,60],[88,180],[66,340],[46,520],[46,610],[-42,610],[-44,520],[-58,340],[-74,180],[-74,50]],true),MT.skin,{n:46,w:8,fx:()=>{blob(S([[-20,60],[30,60],[30,300],[10,460],[-10,300]],true),14,'#FFC9A0',.42);blob(S([[-90,60],[-50,80],[-40,330],[-90,340]],true),12,'#3E2550',.4)}});
  ink(S([[40,90],[52,200],[34,330]]),1,4,'#43264e',1,.5);emb(S([[-46,556],[0,574],[48,556]]),8);for(let i=-3;i<=3;i++){pearl(i*14,582-Math.abs(i)*3,5);if(i%2)gem(i*14,598-Math.abs(i)*3,4.5,'#F4B84E','#FFF3C4')}
  const P=S([[-100,-160],[160,-160],[168,-40],[156,110],[124,270],[96,400],[84,450,1],[20,474],[-60,452,1],[-70,360],[-92,200],[-108,10]],true),F=[[[150,-150],[130,40],[90,240],[60,440]],[[90,-150],[74,60],[44,260],[30,460]],[[30,-150],[20,80],[4,280],[0,464]],[[-40,-150],[-40,60],[-44,260],[-34,456]],[[-90,-120],[-84,60],[-76,240],[-60,420]]];
  paint(P,MT.pit,{n:70,w:0,dir:1.45,da:.12,fx:()=>{F.forEach((q,i)=>{const L=S(q),w=[50,54,48,44,34][i];blob(tube(L.map(p=>[p[0]-10,p[1]]),u=>w*(1-.5*u)),9,'#5A2A16',.7);blob(tube(L.map(p=>[p[0]+w*.42,p[1]]),u=>w*.4*(1-.45*u)),5,'#FFF0AC',.7)});blob(S([[-120,-160],[-80,-160],[-60,440],[-90,440]],true),12,'#4a1d18',.55)}});
  F.forEach((q,i)=>ink(S(q),1,[6,6,5,5,4][i],'#48200F',.6,.9));ink(S([[169,-10],[164,60],[156,110],[124,270],[96,400],[84,450]]),1,8,INK,.2);ink(S([[-108,10],[-102,100],[-92,200],[-70,360],[-60,452]]),1,8,INK,.2);for(let r=0;r<5;r++)for(let i=0;i<4;i++)buti(lerp(-78+r*4,130-r*14,(i+.5*(r%2)+.3)/4),40+r*66,8.5,'#C8402A','#FFF0B0');zari(S([[-64,424],[20,446],[89,420]]),34)},1);
// hands on the flute: the flute passes at y = 128
[['A',[0,0,14,0]],['B',[12,0,0,16]]].forEach(([n,up])=>sprite('h_play'+n,-120,-20,120,210,()=>{fing([[-38,38],[-56,60],[-60,86],[-54,106]],23,5);
  paint(S([[-32,-4],[-44,36],[-48,78],[-34,100],[8,106],[38,98],[48,60],[34,-4]],true),MT.skin,{k:.6,n:14,w:7});
  [[-32,20],[-10,23],[12,23],[33,20]].forEach(([x,w],i)=>{const u=up[i];nail(fing([[x*.92,78],[x*1.02+u*.4,108-u*.2],[x*1.02+u,136-u*.3],[x*.94+u*1.3,154-u*.2]],w,i+2))});two(s=>ink(S([[s*11,84],[s*10,66],[s*8,52]]),1,3,'#43264e',1,.5));wrist()},2));
sprite('marigold',-34,-34,34,34,()=>{for(let r=0;r<3;r++)for(let i=0;i<9-r*2;i++)paint(petal(0,0,i/(9-r*2)*TAU+r*.4,29-r*8,17-r*3),MT.mari,{k:.1,n:0,w:1.8});},2.4);
sprite('jasmine',-30,-30,30,30,()=>{for(let i=0;i<5;i++)paint(petal(0,0,i/5*TAU-.3,26,19),MT.jas,{k:.14,n:1,w:3});pearl(0,0,3.4)},2.4);
sprite('rosebud',-30,-30,30,30,()=>{for(let r=0;r<3;r++)for(let i=0;i<6-r;i++)paint(petal(0,0,i/(6-r)*TAU+r*.5,25-r*6,19-r*3),MT.rose,{k:.14,n:1,w:3})},2.4);
sprite('patti',-6,-20,54,20,()=>{paint(petal(0,0,0,50,24),MT.leaf,{k:.2,n:3,w:3.4});ink([[4,0],[24,0],[44,0]],1,2.4,'#1D3320',1)},2.4);
sprite('kadamb',-60,-60,60,60,()=>{g.fillStyle=rg(-12,-14,54,[0,'#FFE08A'],[.5,'#F0942E'],[1,'#A8481C']);g.beginPath();g.arc(0,0,38,0,TAU);g.fill();for(let i=0;i<150;i++){const a=rnd(i)*TAU,r=40*Math.sqrt(rnd(i+7));ink([[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*(r+6),Math.sin(a)*(r+6)],[Math.cos(a)*(r+12),Math.sin(a)*(r+12)]],1,2.6,i%3?'#FFF0C0':'#C8621E',.6,.85)}ink(arc(0,0,39,39),1,3,INK,.8,.5)},2);
sprite('kamal',-130,-110,130,70,()=>{const M={t:'#F6A8B8',b:'#D05A86',s:'#6A2350',l:'#FFE4E4',r:'#FFF0F0'};paint(S([[-120,30],[0,6],[120,30],[70,54],[0,60],[-70,54]],true),MT.leaf,{k:.4,n:8,w:5});[[-2.9,.95],[-.24,.95],[-2.5,1.1],[-.64,1.1],[-2.1,1.15],[-1.04,1.15],[-1.57,1.2],[-2.7,.62],[-.44,.62],[-1.9,.72],[-1.24,.72]].forEach(([a,q])=>paint(petal(0,26,a,84*q,50),M,{k:.4,n:5,w:5}))},2);
// long flower garland, sways with the breath and the wind
function vanmala(t,W,p){const q=10*W*Math.sin(t*1.3),C=S([[-150,104],[-204,250],[-212,500],[-200+q*.3,800],[-150+q*.8,1060],[-60+q*1.3,1220],[10+q*1.5,1254],[84+q*1.3,1216],[166+q*.8,1050],[206+q*.3,800],[214,500],[204,250],[150,104]],false,4);let d=0,i=0;const at=[];for(let j=1;j<C.length;j++){d+=Math.hypot(C[j][0]-C[j-1][0],C[j][1]-C[j-1][1]);if(d>30){d=0;at.push([C[j],Math.atan2(C[j][1]-C[j-1][1],C[j][0]-C[j-1][0])])}}
  g.save();g.globalAlpha=.35;g.filter='blur(5px)';ink(C.map(([x,y])=>[x-9,y+13]),1,42,'#2c1030',.05);g.restore();
  at.forEach(([[x,y],a],n)=>{if(n%2===0)two(s=>{g.save();g.translate(x,y);g.rotate(a+s*(1.1+.12*Math.sin(t*2+n)));g.scale(.8,.8);put('patti');g.restore()})});
  at.forEach(([[x,y],a],n)=>{const nm=['marigold','jasmine','rosebud','jasmine','neelpushp','jasmine'][n%6];g.save();g.translate(x,y);g.rotate(n*1.3);const z=nm==='marigold'?1.05:.98;g.scale(z,z);put(nm);g.restore()});
  const e=at[Math.floor(at.length/2)][0];g.save();g.translate(e[0],e[1]+16);g.scale(.8,.8);put('kadamb');g.restore()}
function uttariyaBack(t,W){cloth([[170,140],[330,330],[420,640],[470,960],[640,1240]],150,t,2.2,MT.saf,{amt:W,zari:1});cloth([[-120,160],[-300,330],[-380,560],[-360,820]],130,t,.4,MT.saf,{amt:W,zari:1})}
function uttariyaFront(t,W){cloth([[96,24],[172,96],[228,250],[240,460],[268,690],[250,900]],104,t,1.1,MT.saf,{amt:W*.45,neck:1,zari:1})}
// the flute runs from the lips down to the viewer's left; hands of POSE.bansuri are solved onto it
const FA=.13,flP=(d,r=-.07)=>[114*Math.sin(r)-d*Math.cos(FA),66-114*Math.cos(r)+9+d*Math.sin(FA)];
function bansuri(t,p,r,b){const[x,y]=flP(0,r);g.save();g.translate(x,y-5*b);g.rotate(-FA);g.translate(0,0);
  const q=.12*Math.sin(t*1.8);g.save();g.translate(-500,6);g.rotate(FA+q);ink(S([[0,0],[4,30],[0,64]]),1,4,'#7A1E22',.1);paint(S([[-9,60],[9,60],[15,130],[4,122],[0,136],[-6,122],[-15,130]],true),MT.saf,{k:.25,n:5,w:4});pearl(0,58,7);g.restore();
  const T=S([[-520,-13,1],[92,-13,1],[96,0],[92,13,1],[-520,13,1],[-524,0]],true);paint(T,MT.wood,{k:.35,n:20,w:6,dir:.05});[-505,-420,-190,74].forEach((X,i)=>{paint(S([[X-9,-16,1],[X+9,-16,1],[X+9,16,1],[X-9,16,1]],true),MT.gold,{k:.2,n:2,w:4});if(i%3===0)gem(X,0,5)});
  for(let i=0;i<6;i++){g.fillStyle='#2a100c';g.beginPath();g.ellipse(-[80,104,128,312,336,360][i],-3,6,5,0,0,TAU);g.fill()}g.restore()}
const armTo=(s,E,H,D)=>{const X=s*252,a=(f,t)=>Math.atan2(s*(t[0]-f[0]),t[1]-f[1]),n=(f,t)=>Math.hypot(t[0]-f[0],t[1]-f[1]),Sh=[X,188],w=[H[0]-141*D[0],H[1]-141*D[1]],nr=x=>x<-1.2?x+TAU:x,a0=a(Sh,E),a1=nr(a(E,w)),a2=nr(a(w,H));return{a:[a0,a1-a0,a2-a1],s:[n(Sh,E)/330,n(E,w)/296]}};
{const u=(x,y)=>{const n=Math.hypot(x,y);return[x/n,y/n]},R=armTo(1,[186,392],flP(104),u(-.6,-.8)),L=armTo(-1,[-414,432],flP(336),u(.16,-1));
POSE.bansuri={aR:R.a,sR:R.s,aL:L.a,sL:L.s,hR:'play',hL:'play',flute:1,lR:[.02,-.03],lL:[-.17,.13],lean:.02,hip:14,head:-.07}}
EXP.madhur={eyeL:.34,eyeR:.34,smile:.25,wide:-.45,browIn:.35,browOut:.1,ly:.2};EXP.leen={...EXP.madhur,eyeL:0,eyeR:0};
