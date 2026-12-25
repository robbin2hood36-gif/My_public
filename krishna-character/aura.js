// prabhamandal: a small, light halo behind the head. The user asked for small and soft: no petals, no hard rays, no solid disc
const AURA_R=290,AURA_S=1.25; // radius of the painted ring; AURA_S = its size on him (1 was a little too small for the user, 1.6 with petals far too big)
lazy('AURA',()=>on(mk(1200,1200),()=>{g.translate(600,600); // 1 px = 1 unit
  g.fillStyle=rg(0,0,560,[0,'rgba(255,206,120,.7)'],[.34,'rgba(255,190,104,.6)'],[.5,'rgba(255,178,92,.48)'],[.56,'rgba(255,168,90,.26)'],[.76,'rgba(255,156,90,.1)'],[1,'rgba(255,150,90,0)']);g.fillRect(-600,-600,1200,1200);
  [[13,.16,'255,206,120'],[6,.5,'255,226,160'],[2.4,.95,'255,250,226']].forEach(([w,a,c])=>{g.lineWidth=w;g.strokeStyle=`rgba(${c},${a})`;g.beginPath();g.arc(0,0,AURA_R,0,TAU);g.stroke()})}));
// a = 0..1 how far it has appeared, x,y = middle of the head
function prabha(x,y,t,a){if(a<=0)return;const e=ss(a),s=AURA_S*lerp(.72,1,e)*(1+.012*Math.sin(t*2));g.save();g.translate(x,y);g.globalAlpha*=e*(.92+.08*Math.sin(t*1.6));g.save();g.scale(s,s);g.drawImage(AURA,-600,-600);g.globalCompositeOperation='lighter';g.globalAlpha*=.42;g.drawImage(AURA,-600,-600);g.restore();
  // a few faint sparks float up
  g.globalCompositeOperation='lighter';const A=g.globalAlpha;for(let i=0;i<9;i++){const T=2.6+rnd(i),q=(t/T+rnd(i+5))%1,b=rnd(i+9)*TAU,R=AURA_R*AURA_S*(1+.3*q),r=(4+5*rnd(i+2))*(1-.6*q),X=Math.cos(b)*R,Y=Math.sin(b)*R-90*q;g.globalAlpha=A*.7*Math.sin(Math.PI*q);g.fillStyle=rg(X,Y,r*3,[0,'rgba(255,246,210,1)'],[.3,'rgba(255,210,120,.6)'],[1,'rgba(255,180,80,0)']);g.fillRect(X-r*3,Y-r*3,r*6,r*6)}g.restore()}
// where the middle of the head is, for a step q
const sirKahan=q=>{const h=(66-215*HS/q.f),y=(h-860)*q.f,l=q.lean||0;return[(q.hip||0)-Math.sin(l)*y,860+q.y+Math.cos(l)*y]};
