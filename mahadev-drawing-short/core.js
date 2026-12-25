// drawing helpers: everything is a list of points, so it can be drawn stroke by stroke, painted, and bent (breathing, sway)
const cv=document.getElementById('c'); let g=cv.getContext('2d');
const PAPER='#FBF8F1', INK='#1d1623', TAU=Math.PI*2;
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
// fill a shape as if with a wide brush going to and fro
function brush(P,p,col){if(p<=0)return;g.save();trace(P);if(p>=1){g.fillStyle=col;g.fill();g.restore();return}
  g.clip();const[a,b,c,d]=box(P),h=d-b,w=c-a,row=cl(h/9,14,60),n=Math.ceil((h+w*.35)/row)+1,q=p*n;g.strokeStyle=col;g.lineCap=g.lineJoin='round';g.lineWidth=row*1.7;g.beginPath();
  for(let i=0;i<=Math.floor(q);i++){const f=Math.min(1,q-i),L=i%2,x0=L?c+10:a-10,x1=L?a-10:c+10,y=x=>b+i*row-(x-a)*.35+(i%3)*2;if(!i)g.moveTo(x0,y(x0));else g.lineTo(x0,y(x0));g.lineTo(lerp(x0,x1,f),y(lerp(x0,x1,f)))}
  g.stroke();g.restore()}
// cel shadow / rim: the part of P that is outside P moved by dx,dy
function cel(P,dx,dy,col,al=1){if(al<=0)return;g.save();trace(P);g.clip();g.globalAlpha*=al;g.fillStyle=col;g.beginPath();g.rect(-3000,-3000,6000,6000);g.moveTo(P[0][0]+dx,P[0][1]+dy);for(const q of P)g.lineTo(q[0]+dx,q[1]+dy);g.closePath();g.fill('evenodd');g.restore()}
const inside=(P,f)=>{g.save();trace(P);g.clip();f();g.restore()};
const rg=(x,y,r,...st)=>{const q=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,c])=>q.addColorStop(o,c));return q};
const lg=(x,y,X,Y,...st)=>{const q=g.createLinearGradient(x,y,X,Y);st.forEach(([o,c])=>q.addColorStop(o,c));return q};
const poly=(P,col,al=1)=>{g.save();g.globalAlpha*=al;g.fillStyle=col;trace(P);g.fill();g.restore()};
