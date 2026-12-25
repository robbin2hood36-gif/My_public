// drawing helpers: everything is a list of points, so it can be drawn stroke by stroke, painted, and bent (breathing, sway)
const cv=document.getElementById('c'); let g=cv.getContext('2d');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const on=(c,f)=>{const o=g;g=c.getContext('2d');g.save();f();g.restore();g=o;return c};
const INK='#2e1412', TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), k=(t,a,b)=>cl((t-a)/(b-a)), ss=x=>{x=cl(x);return x*x*(3-2*x)}, e3=x=>1-Math.pow(1-cl(x),3);
const lerp=(a,b,x)=>a+(b-a)*x, rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
// spline through points; a third value 1 marks a sharp corner
function S(P,closed=false,step=3){
  const n=P.length,out=[],at=i=>closed?P[(i+n)%n]:P[cl(i,0,n-1)],m=closed?n:n-1;
  for(let i=0;i<m;i++){let p1=at(i),p2=at(i+1),p0=p1[2]?p1:at(i-1),p3=p2[2]?p2:at(i+2);
    const L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),c=Math.max(2,Math.round(L/step));
    for(let j=0;j<c;j++){const u=j/c,u2=u*u,u3=u2*u,f=q=>.5*(2*p1[q]+(p2[q]-p0[q])*u+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*u2+(3*p1[q]-p0[q]-3*p2[q]+p3[q])*u3);out.push([f(0),f(1)]);}}
  out.push(closed?[...out[0]]:[P[n-1][0],P[n-1][1]]);return out;}
const mir=P=>P.map(p=>[-p[0],p[1],p[2]]);
const arc=(x,y,rx,ry=rx,a=0,b=TAU,rot=0)=>{const o=[],n=Math.max(10,Math.round(Math.abs(b-a)*Math.max(rx,ry)/4)),c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<=n;i++){const q=a+(b-a)*i/n,X=rx*Math.cos(q),Y=ry*Math.sin(q);o.push([x+X*c-Y*s,y+X*s+Y*c])}return o};
// tube: closed outline around a centre line with changing width
function tube(C,w){const L=[],R=[],n=C.length;for(let i=0;i<n;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,r=w(i/(n-1))/2;L.push([C[i][0]+nx*r,C[i][1]+ny*r]);R.unshift([C[i][0]-nx*r,C[i][1]-ny*r])}const o=[...L,...R];o.push([...o[0]]);return o}
function trace(P,c=g){c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)c.lineTo(P[i][0],P[i][1])}
// pen stroke, thick in the middle and thin at the ends
function ink(P,p=1,w=4,col=INK,taper=.7,al=1){
  if(p<=0||al<=0)return;const n=Math.max(2,Math.ceil(P.length*cl(p)));const wd=u=>w*(1-taper+taper*Math.pow(Math.sin(Math.PI*cl(u,.02,.98)),.55));g.save();g.globalAlpha*=al;
  const E=P[P.length-1];if(Math.hypot(E[0]-P[0][0],E[1]-P[0][1])>3){const Q=P.slice(0,n),e=Math.min(1,p),a=Q[0],b=Q[Q.length-1];g.fillStyle=col;trace(tube(Q,u=>wd(u*e)));const r0=wd(0)/2,r1=wd(e)/2;g.moveTo(a[0]+r0,a[1]);g.arc(a[0],a[1],r0,0,TAU,true);g.moveTo(b[0]+r1,b[1]);g.arc(b[0],b[1],r1,0,TAU,true);g.fill('nonzero');g.restore();return}g.strokeStyle=col;g.lineCap=g.lineJoin='round';
  const st=2;for(let i=0;i<n-1;i+=st){const u=(i+st/2)/P.length,W=wd(u)*(1+.1*Math.sin(i*.1));
    g.lineWidth=W;g.beginPath();g.moveTo(P[i][0],P[i][1]);for(let j=1;j<=st&&i+j<n;j++)g.lineTo(P[i+j][0],P[i+j][1]);g.stroke()}g.restore()}
function box(P){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of P){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}return[a,b,c,d]}
// cel shadow / rim: the part of P that is outside P moved by dx,dy
function cel(P,dx,dy,col,al=1){if(al<=0)return;g.save();trace(P);g.clip();g.globalAlpha*=al;g.fillStyle=col;g.beginPath();g.rect(-3000,-3000,6000,6000);g.moveTo(P[0][0]+dx,P[0][1]+dy);for(const q of P)g.lineTo(q[0]+dx,q[1]+dy);g.closePath();g.fill('evenodd');g.restore()}
const inside=(P,f)=>{g.save();trace(P);g.clip();f();g.restore()};
const rg=(x,y,r,...st)=>{const q=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,c])=>q.addColorStop(o,c));return q};
const lg=(x,y,X,Y,...st)=>{const q=g.createLinearGradient(x,y,X,Y);st.forEach(([o,c])=>q.addColorStop(o,c));return q};
const poly=(P,col,al=1)=>{g.save();g.globalAlpha*=al;g.fillStyle=col;trace(P);g.fill();g.restore()};

// ---- painterly helpers: soft shadow, soft light, brush dabs, sketchy double outline
let PX=1; // pixels per unit of the sprite being painted (blur is measured in pixels)
const wob=(P,a,s)=>P.map((p,i)=>[p[0]+a*Math.sin(i*.11+s)+a*.5*Math.sin(i*.31+s*2),p[1]+a*Math.cos(i*.13+s*1.7)]);
// ---- CRAFT look: the same shapes and colours, but shaded by hand: pencil hatching in the shadows, rough pencil edge, paper under the paint
let HA=1; // amount of hatching (small on the face)
let CRAFT=location.hash.includes('craft')?1:0; // off: the user chose the smooth painted look
const DARK={},isDark=c=>DARK[c]??(DARK[c]=c[0]==='#'&&c.length===7&&(parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5,7),16)*.11)<92);
// pencil hatching tile, 220 units, seamless
const HTC={};function hatchOf(col,a=.1){const key=col+a;if(!HTC[key]){const n=220,R=2;HTC[key]=on(mk(n*R,n*R),()=>{g.scale(R,R);g.lineCap='round';for(let i=0;i<118;i++){const x=rnd(i*3+1)*n,y=rnd(i*5+2)*n,L=30+62*rnd(i*7+3),w=1.5+1.9*rnd(i*11+4),b=a+(rnd(i*13)-.5)*.1;for(const X of[-n,0,n])for(const Y of[-n,0,n]){g.globalAlpha=.55+.45*rnd(i*17);g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x+X,y+Y);g.quadraticCurveTo(x+X+Math.sin(b)*L*.5+3*(rnd(i)-.5),y+Y+L*.5,x+X+Math.sin(b)*L,y+Y+Math.cos(b)*L);g.stroke()}}})}
  const p=g.createPattern(HTC[key],'repeat');p.setTransform(new DOMMatrix().scale(.5));return p}
const offRect=(P,dx,dy)=>{g.beginPath();g.rect(-4000,-4000,8000,8000);g.moveTo(P[0][0]+dx,P[0][1]+dy);for(const q of P)g.lineTo(q[0]+dx,q[1]+dy);g.closePath()};
function soft(P,dx,dy,b,col,al=1){const h=CRAFT&&b>4.5&&isDark(col);g.save();trace(P);g.clip();g.save();g.filter=`blur(${b*PX*(h?.75:1)}px)`;g.globalAlpha*=al*(h?.6:1);g.fillStyle=col;offRect(P,dx,dy);g.fill('evenodd');g.restore();
  if(h){const a=g.globalAlpha;g.fillStyle=hatchOf(col);[[1.3,.8],[2.5,.6]].forEach(([q,u])=>{g.globalAlpha=a*al*u*HA;offRect(P,dx*q,dy*q);g.fill('evenodd')})}g.restore()}
function blob(P,b,col,al=1){const h=CRAFT&&HA>0&&b>5.6&&isDark(col);g.save();g.filter=`blur(${b*PX*(h?.8:CRAFT&&b>4?.72:1)}px)`;poly(P,col,al*(h?.55:1));g.restore();if(h){g.save();g.globalAlpha*=Math.min(1,al*1.15)*HA;g.fillStyle=hatchOf(col,.1);trace(P);g.fill();g.restore()}}
// rough pencil edge, baked once into every painted part
function rough(c){if(!CRAFT)return c;const d=mk(c.width,c.height),x=d.getContext('2d');x.filter='url(#rough)';x.drawImage(c,0,0);return d}
function sketch(P,w=7,s=1,col=INK){ink(wob(P,1.3,s),1,w*.74,col,.62);ink(wob(P,3.2,s+4),1,w*.26,col,.8,.75)}
function dabs(P,a,b,n,s=1,dir=1.2,al=.1){const[x0,y0,x1,y1]=box(P);for(let i=0;i<n;i++){const x=lerp(x0,x1,rnd(i*3+s)),y=lerp(y0,y1,rnd(i*5+s+.3)),L=30+90*rnd(i+s*7),d=dir+(rnd(i+s*9)-.5)*.6;ink([[x,y],[x+Math.cos(d)*L*.5+4,y+Math.sin(d)*L*.5],[x+Math.cos(d)*L,y+Math.sin(d)*L]],1,5+12*rnd(i+s*11),i%2?a:b,1,al)}}
// M = {t,b: top/bottom colour, s: shadow, l: light}
function paint(P,M,o={}){const[x0,y0,x1,y1]=box(P);g.save();trace(P);g.clip();g.fillStyle=lg(0,y0,0,y1,[0,M.t],[1,M.b]);g.fillRect(x0-5,y0-5,x1-x0+10,y1-y0+10);
  dabs(P,M.l,M.s,o.n??46,o.seed||1,o.dir??1.2,o.da??.1);g.restore();
  const k=o.k||1;soft(P,-16*k,-22*k,18*k,M.s,.85);soft(P,15*k,4*k,12*k,M.s,.5);soft(P,-7*k,11*k,7*k,M.l,.62);
  if(o.fx){g.save();trace(P);g.clip();o.fx();g.restore()}
  if(!o.noRim)soft(P,-3.2*k,4*k,1.4,M.r||'#FFE3B0',.75);
  if(o.w!==0)sketch(P,o.w||7,o.seed||1)}
const spiral=(x,y,r,turn,a0,d=1)=>{const o=[],n=Math.ceil(turn*26);for(let i=0;i<=n;i++){const u=i/n,q=a0+d*u*turn*TAU,R=r*(1-u*.88);o.push([x+R*Math.cos(q),y+R*Math.sin(q)])}return o};
