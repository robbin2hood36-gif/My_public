// 24 s film: Krishna with the flute on the Yamuna bank, told in manga panels that fill with colour
const DUSK={top:'#FFF2E0',mid:'#F2C4AA',low:'#8F78AC',key:'rgba(255,190,110,.7)',rim:'#FFC98A'};
const VR=(w,h,x,y,z,o,L={})=>{g.save();g.translate(w/2,h/2);g.scale(z,z);g.translate(-x,-y);if(o.shadow)krishnaShadow(o.pose||POSE.khada);lit(()=>krishna({fit:'vraj',z,wind:1,...o}),{...DUSK,floor:h*1.05,...L});g.restore()};
// ribbons of music leaving the flute
function sur(t,x,y,s,a=1){g.save();g.globalCompositeOperation='lighter';for(let j=0;j<4;j++){const P=[];for(let i=0;i<=16;i++){const u=i/16;P.push([x-u*620*s,y-u*(120+60*j)*s+Math.sin(u*7-t*2.4+j*1.3)*(14+52*u)*s])}const C=S(P,false,12);g.globalAlpha=a*(.55-.09*j);ink(C,1,(7-j)*s,'#FFD27A',.95);ink(C,1,2.4*s,'#FFF6D0',.9)}
  for(let i=0;i<12;i++){const u=(t*.22+rnd(i))%1,X=x-u*640*s,Y=y-u*(120+60*(i%4))*s+Math.sin(u*7-t*2.4+(i%4)*1.3)*(14+52*u)*s,r=(5+6*rnd(i+3))*s;g.globalAlpha=a*Math.sin(u*Math.PI);g.fillStyle=rg(X,Y,r*2.6,[0,'#FFFBE0'],[.3,'rgba(255,210,110,.8)'],[1,'rgba(255,170,60,0)']);g.fillRect(X-r*3,Y-r*3,r*6,r*6)}g.restore()}
const CC={},cvs=(n,w,h)=>{w=Math.ceil(w);h=Math.ceil(h);const c=CC[n]||(CC[n]=mk(w,h));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return c};
const petalsV=(t,n,w,h,a)=>petals(t,n,w,h,a);
// Krishna mirrored in the river
function chhaya(t,w,h,o={}){const q=w/1080,R=cvs('refl',w,h);g.save();g.scale(q,q);g.translate(-(o.sx||0),0);g.save();g.translate(0,-60);g.scale(1,Math.max(1,h/q/1200));g.drawImage(waterBase,-300,0);g.restore();g.restore();
  on(R,()=>{g.clearRect(0,0,w,h);g.translate(0,h);g.scale(1,-1);VR(w,h,o.x??-60,o.y??200,(o.z??.62)*q,{t,pose:POSE.bansuri,exp:EXP.leen},{low:'#C8A0B8',floor:h*1.6})});
  const n=Math.ceil(h/(7*q)),d=h/n;g.save();g.globalAlpha=.86;for(let i=0;i<n;i++){const u=i/n,k=(2+9*u)*q,dx=k*Math.sin(t*2.6+i*.42)+k*.5*Math.sin(t*4.1+i*.9);g.drawImage(R,0,i*d,w,d+.6,dx,i*d,w,d+.8)}g.restore();
  g.save();g.globalAlpha=.2;g.fillStyle='#3B4590';g.fillRect(0,0,w,h);g.restore();
  g.save();g.globalCompositeOperation='lighter';for(let i=0;i<120;i++){const y=rnd(i)*h,W=lerp(30,190,rnd(i+4))*q,x=((rnd(i+9)*1.4*w+t*26*q)%(1.4*w))-.2*w,b=Math.max(0,Math.sin(t*(1.6+rnd(i))+i*2));g.globalAlpha=.34*b;g.fillStyle=i%3?'#FFD6A0':'#C8A0D8';g.beginPath();g.ellipse(x,y,W/2,2.6*q,0,0,TAU);g.fill()}g.restore();
  (o.rings||[]).forEach(([X,Y,t0])=>{for(let j=0;j<3;j++){const u=k(t,t0+j*.32,t0+j*.32+2.4);if(u<=0||u>=1)continue;const r=u*430*q;g.save();g.globalAlpha=(1-u)*.8;g.strokeStyle='#FFE9C8';g.lineWidth=6*q*(1-u)+1;g.beginPath();g.ellipse(X*w,Y*h,r,r*.3,0,0,TAU);g.stroke();g.restore()}})}
const kin=(t,w,h,L)=>{const q=w/1080;g.save();g.scale(q,q);L.forEach(([x,y,z],i)=>lotusAt(x,y,z,t,i));g.restore()};
const soft4=(c,w,h,b)=>{g.save();g.filter=`blur(${b}px)`;g.drawImage(c,-b,-b,w+2*b,h+2*b);g.restore()};
const place=(t,w,h,z,cx,cy,b,o)=>{const c=cvs('bg'+Math.round(w),w/2,h/2);on(c,()=>{const f=tat(t,w/2,h/2,z,cx,cy,o);if(o&&o.fr)f()});soft4(c,w,h,b)};
// ---- shots: each draws itself into any canvas size
const SH={
  wide(t,w,h,u=0,o={}){const q=w/1080,z=lerp(1,1.14,u),f=tat(t,w,h,z,lerp(540,500,u),lerp(960,1010,u),{cy0:-60});const Z=.42*z;VR(w,h,lerp(20,-20,u),lerp(905,800,u)+(o.dy||0),Z*q,{t,shadow:1,pose:POSE.bansuri,exp:EXP.leen,wind:1.1});sur(t,w/2-255*q*z,h/2-(o.sy??385)*q*z,.85*q,.9);f();flies(t,26,w,h);petalsV(t,9,w,h,.9)},
  flute(t,w,h,u=0,e=EXP.leen){const q=w/1080;place(t,w,h,1.5+.06*u,560,900,5*q,{tree:false,lotus:false});flies(t,14,w,h);sur(t,w/2-430*q,h/2-70*q,1.1*q,.8);VR(w,h,-105,60,lerp(1.02,1.16,u)*q,{t,pose:POSE.bansuri,exp:e,wind:1.2,blink:false,head:.02*Math.sin(t*1.1)});petalsV(t,10,w,h,.9)},
  eyes(t,w,h,e){const q=w/530;place(t,w,h,2.2,500,820,6*q,{tree:false,lotus:false,bank:false});VR(w,h,4,-126,1.72*q,{t,pose:POSE.khada,exp:e,blink:false,wind:1.2},{floor:h*1.7})},
  ungli(t,w,h){const q=w/465;place(t,w,h,1.8,640,900,5*q,{tree:false,lotus:false,bank:false});VR(w,h,-215,36,.86*q,{t,pose:POSE.bansuri,exp:EXP.leen,wind:1},{floor:h*1.6});sur(t,-20*q,h*.40,.5*q,.8)},
  jal(t,w,h){const q=w/370;chhaya(t,w,h,{z:1.42,x:-30,y:260,sx:120,rings:[[.42,.60,8.3],[.7,.3,10]]});g.save();g.scale(q,q);lotusAt(96,150,.62,t,1);lotusAt(286,690,.8,t,3);g.restore()},
  adha(t,w,h,u=0){const q=w/690;place(t,w,h,1.25,420,930,3*q,{tree:true,fr:1,cy0:-40});flies(t,16,w,h);sur(t,w/2-235*q,h/2-170*q,.62*q,.9);VR(w,h,-70,230,.66*q,{t,pose:POSE.bansuri,exp:EXP.madhur,wind:1.3,blink:false,head:.02*Math.sin(t*1.1)});petalsV(t,8,w,h,1)},
  mukh(t,w,h,u,e){const q=w/1080;place(t,w,h,1.6-.06*u,520,860,6*q,{tree:false,lotus:false});flies(t,14,w,h);VR(w,h,0,-70,lerp(1.62,1.46,u)*q,{t,exp:e,turn:lerp(-.7,.35,ss(u)),head:.03*Math.sin(t*1.2)-.02,wind:1.3,blink:false});petalsV(t,16,w,h,1)},
};
// ---- manga look: grey, halftone dots, paper
const dotT=on(mk(14,14),()=>{const d=g.createImageData(14,14);for(let y=0;y<14;y++)for(let x=0;x<14;x++){const v=128+62*(Math.cos(x/14*TAU)+Math.cos(y/14*TAU)),i=(y*14+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)});
function manga(src,w,h,z=1){const A=cvs('mA'+Math.round(w)+'x'+Math.round(h),w,h),B=cvs('mB'+Math.round(w)+'x'+Math.round(h),w,h);on(A,()=>{g.filter='grayscale(1) brightness(1.5) contrast(1.35)';g.drawImage(src,0,0);g.filter='none';g.globalCompositeOperation='hard-light';g.globalAlpha=.62;const p=g.createPattern(dotT,'repeat');p.setTransform(new DOMMatrix().rotate(45).scale(.62*z));g.fillStyle=p;g.fillRect(0,0,w,h)});
  on(B,()=>{g.filter='contrast(2.6) brightness(1.08)';g.drawImage(A,0,0);g.filter='none';g.globalCompositeOperation='multiply';g.fillStyle='#FBF3E4';g.fillRect(0,0,w,h)});return B}
// draws shot f with colour amount c (0 = ink, 1 = colour); colour enters as a slanted brush edge
function tint(f,w,h,c,key,z=1){const C=cvs('c'+key,w,h);on(C,()=>f(w,h));if(c<1)g.drawImage(manga(C,w,h,z),0,0);if(c<=0)return;if(c>=1){g.drawImage(C,0,0);return}
  const x=lerp(-.35,1.45,c)*w,P=[[-10,-10],[x+.3*w,-10]];for(let i=0;i<=30;i++){const v=i/30;P.push([x+.3*w-.6*w*v+(rnd(i)-.5)*.07*w+.02*w*Math.sin(i*1.7),v*h])}P.push([-10,h+10]);g.save();trace(S(P,true,8));g.clip();g.drawImage(C,0,0);g.restore();ink(S(P.slice(1,-1),false,8),1,.02*w,'#FFE9B8',.6,.8)}
const PG=[ // key, polygon on a 1080 x 1920 page
 ['wide',[[34,34],[1046,34],[1046,520],[34,604]]],['eyes',[[34,630],[628,581],[578,980],[34,980]]],['ungli',[[654,579],[1046,546],[1046,980],[604,980]]],['jal',[[34,1006],[404,1006],[352,1886],[34,1886]]],['adha',[[430,1006],[1046,1006],[1046,1886],[378,1886]]]];
const label=(s,x,y,z,o={})=>{g.save();g.translate(x,y);g.rotate(o.r||0);g.font=z+'px Yatra';g.textBaseline='middle';const W=g.measureText(s).width;if(o.box){g.fillStyle='#FFF8EA';g.fillRect(-18,-z*.78,W+36,z*1.5);g.strokeStyle='#1a0e14';g.lineWidth=5;g.strokeRect(-18,-z*.78,W+36,z*1.5);g.fillStyle='#1a0e14';g.fillText(s,0,z*.06)}else{g.lineJoin='round';g.strokeStyle='#fff';g.lineWidth=z*.2;g.strokeText(s,0,0);g.strokeStyle='#1a0e14';g.lineWidth=z*.07;g.strokeText(s,0,0);g.fillStyle=o.c||'#1a0e14';g.fillText(s,0,0)}g.restore()};
function page(t,w,h,st,ex={}){const q=w/1080;g.save();g.fillStyle='#FBF5E9';g.fillRect(0,0,w,h);g.globalAlpha=.16;for(let y=0;y<h;y+=512)for(let x=0;x<w;x+=512)g.drawImage(grain,x,y);g.restore();
  PG.forEach(([n,P],i)=>{const[p,c]=st[i];if(p<=0)return;const[x0,y0,x1,y1]=box(P),W=(x1-x0)*q,H=(y1-y0)*q,e=1-Math.pow(1-cl(p),3),d=[[0,-1],[-1,0],[1,0],[0,1],[1,.6]][i],Q=P.map(([x,y])=>[x*q,y*q]);g.save();g.translate(d[0]*(1-e)*w*.8,d[1]*(1-e)*h*.5);
    const e0=ex.eye||EXP.madhur,f={wide:(a,b)=>SH.wide(t,a,b,.5,{dy:-850,sy:15}),eyes:(a,b)=>SH.eyes(t,a,b,e0),ungli:(a,b)=>SH.ungli(t,a,b),jal:(a,b)=>SH.jal(t,a,b),adha:(a,b)=>SH.adha(t,a,b)}[n];
    g.save();trace(Q);g.closePath();g.clip();g.translate(x0*q,y0*q);tint(f,W,H,c,n+Math.round(w),q);g.restore();g.lineJoin='miter';g.strokeStyle='#160b12';g.lineWidth=10*q;trace(Q);g.closePath();g.stroke();g.restore()});
  g.save();g.scale(q,q);if(st[0][0]>=1)label('यमुना तट, वृन्दावन',70,86,40,{box:1});const s=ss(k(t,ex.sfx||-9,(ex.sfx||-9)+.3));if(st[3][0]>=1&&s>0){g.save();g.translate(76,1330);g.scale(s,s);label('कल',0,0,96,{r:-.16,c:'#2B4FA8'});label('कल',70,96,84,{r:-.1,c:'#2B4FA8'});g.restore()}g.restore()}
// ---- the film
const DV=24,CV=[0,4,7.2,13.6,16.8,19.4];
function vrajFrame(T){const w=1080,h=1920;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,w,h);let s=0;while(CV[s+1]&&T>=CV[s+1])s++;const t=T,u=T-CV[s];
  if(s===0){tint((a,b)=>SH.wide(t,a,b,ss(u/4.6)),w,h,ss(k(u,.55,2.0)),'full');const a=ss(k(u,.5,.8))*(1-ss(k(u,3.3,3.6)));if(a){g.save();g.globalAlpha=a;label('यमुना तट, वृन्दावन',70,1740,58,{box:1});g.restore()}}
  else if(s===1){SH.flute(t,w,h,u/3.2,mixE(EXP.leen,EXP.madhur,ss(k(u,1.5,2.2))));flash(.5*(1-ss(k(u,0,.35))),'255,240,215')}
  else if(s===2){const z=1+1.55*Math.pow(ss(k(u,5.0,6.4)),1.4),q=ss(k(u,5.0,6.3)),st=PG.map((_,i)=>[k(u,.05+i*.42,.4+i*.42),ss(k(u,1.0+i*.55,2.0+i*.55))]);g.save();g.translate(540,960);g.scale(z,z);g.translate(-lerp(540,712,q),-lerp(960,1446,q));page(t,w,h,st,{eye:mixE(EXP.leen,EXP.madhur,ss(k(u,2.0,2.7))),sfx:CV[2]+2.5});g.restore();flash(ss(k(u,6.05,6.4)),'255,240,215')}
  else if(s===3){SH.mukh(t,w,h,u/3.2,seq(u,[[0,'dhyan'],[.95,'shaant',.45],[2.0,'muskaan',.6]]));flash(1-ss(k(u,0,.5)),'255,240,215')}
  else if(s===4){chhaya(t,w,h,{z:.98,x:-70,y:lerp(230,170,u/2.6),rings:[[.55,.52,CV[4]+.5],[.3,.75,CV[4]+1.3]]});kin(t,w,h,[[170,330,.95],[930,560,.75],[900,1650,1.25],[150,1500,1.0]]);petalsV(t,8,w,h,1)}
  else{const a=ss(k(u,2.5,3.6)),m=1-.17*a;g.save();g.fillStyle='#FBF5E9';g.fillRect(0,0,w,h);g.translate(540,960-60*a);g.scale(m,m);g.translate(-540,-960);if(a){g.beginPath();g.rect(0,0,w,h);g.clip()}if(a){const C=cvs('end',w,h);on(C,()=>SH.wide(t,w,h,1-ss(u/4.6)));g.drawImage(C,0,0)}else SH.wide(t,w,h,1-ss(u/4.6));g.restore();if(a){g.save();g.translate(540,960-60*a);g.scale(m,m);g.strokeStyle='#160b12';g.lineWidth=14;g.globalAlpha=a;g.strokeRect(-540,-960,1080,1920);g.restore();g.save();g.globalAlpha=ss(k(u,3.0,3.6));g.fillStyle='#1a0e14';g.font='104px Yatra';g.textAlign='center';g.textBaseline='middle';g.fillText('श्रीकृष्ण',540,1786);g.restore()}}
  grade(w,h,{bloom:.2,vig:s===2||s===5?'#e8dcd4':'#5a4058'});flash(1-ss(k(T,0,.3)),'251,245,233');flash(ss(k(T,DV-.35,DV-.02)),'251,245,233')}
if(location.hash!=='#yuddh')window.renderFrame=vrajFrame;
window.mangaPage=(col=1)=>{const w=2160,h=3840;cv.width=w;cv.height=h;g=cv.getContext('2d');page(9.7,w,h,PG.map(()=>[1,col]),{eye:EXP.madhur,sfx:1})};
