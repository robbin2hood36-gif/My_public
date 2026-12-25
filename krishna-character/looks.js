// five face options for the user to choose from
EXP.mohan={eyeL:.8,eyeR:.8,smile:.95,wide:.12,browIn:.3,browOut:.1};EXP.manohar={eyeL:.72,eyeR:.72,smile:.8,wide:.05,browIn:.35,browOut:.05};EXP.khili={eyeL:.62,eyeR:.62,happy:.2,smile:1,open:.42,wide:.3,browIn:.45,browOut:.2};
const LOOKS=[
 {look:{jaw:0,eye:1,lips:.6,fold:.4,curls:0,mor:3},e:'manohar',turn:.1,head:.0},
 {look:{jaw:17,eye:1.05,lips:.7,fold:0,curls:0,mor:3},e:'mohan',turn:-.1,head:0},
 {look:{jaw:5,eye:1.17,lips:1,fold:0,curls:0,mor:3},e:'mohan',turn:.15,head:.02},
 {look:{jaw:6,eye:1.1,lips:1,fold:0,curls:1,mor:1},e:'manohar',turn:-.1,head:-.05},
 {look:{jaw:7,eye:1.12,lips:.9,fold:0,curls:1,mor:3},e:'khili',turn:.2,head:.05}];
window.faceOption=(i,badge=1)=>{const w=1500,h=2100,L=LOOKS[i],t=1.2+i*.37;cv.width=w;cv.height=h;g=cv.getContext('2d');const c=mk(w,h);on(c,()=>tat(t,w,h,1.5,520,900,{tree:false,lotus:false,bank:false}));g.filter='blur(9px)';g.drawImage(c,-20,-20,w+40,h+40);g.filter='none';flies(t,14,w,h);
  g.save();g.translate(w/2,h/2);g.scale(2.5,2.5);g.translate(0,229);lit(()=>krishna({fit:'vraj',z:2.1,wind:1,t,blink:false,exp:EXP[L.e],look:L.look,turn:L.turn,head:L.head}),{top:'#FFF4E6',mid:'#F8D2BA',low:'#A48CBC',key:'rgba(255,196,120,.6)',rim:'#FFD09A',rimW:7,floor:h*1.15});g.restore();grade(w,h,{bloom:.2,vig:'#6a5068'});
  if(badge){g.fillStyle='#FFF8EA';g.beginPath();g.arc(120,1980,66,0,TAU);g.fill();g.strokeStyle='#1a0e14';g.lineWidth=7;g.stroke();g.fillStyle='#1a0e14';g.font='84px Yatra';g.textAlign='center';g.textBaseline='middle';g.fillText(['१','२','३','४','५'][i],120,1986)}};

// full outfit card
window.poshak=(badge=1)=>{const w=1500,h=2300,t=1.6;cv.width=w;cv.height=h;g=cv.getContext('2d');const f=tat(t,w,h,1,540,985,{tree:true,tx:830,cy0:-190});g.save();g.translate(w/2,h/2);g.scale(.655,.655);g.translate(20,-880);const p={...POSE.khada,aR:[.3,.3,0],aL:[.34,.42,0],lR:[.1,.02],lL:[.14,.02]};krishnaShadow(p);lit(()=>krishna({fit:'vraj',z:.7,wind:.9,t,blink:false,exp:EXP.manohar,pose:p,look:LOOK}),{...DUSK,low:'#A890B8',floor:h*1.1});g.restore();f();petals(t,8,w,h,.9);grade(w,h,{bloom:.18,vig:'#6a5068'})};
// ---- the locked look: final face, body study, flute, and the jaw between the first (sharp) and second (wide) version
LOOKS.push({look:LOOK,e:'manohar',turn:.08,head:0});
const card=(w,h,T,s,dy,o)=>{cv.width=w;cv.height=h;g=cv.getContext('2d');const f=tat(T,w,h,1,540,985,{tree:!!o.tree,tx:830,cy0:-190});g.save();g.translate(w/2+(o.dx||0),h/2);g.scale(s,s);g.translate(20,dy);if(o.sh)krishnaShadow(o.pose);lit(()=>krishna({fit:'vraj',z:s,wind:.8,t:T,blink:false,exp:EXP[o.e||'manohar'],pose:o.pose,look:LOOK}),{...DUSK,low:'#A890B8',floor:h*1.1});g.restore();f();if(o.pet)petals(T,8,w,h,.9);grade(w,h,{bloom:.18,vig:'#6a5068'})};
window.FINAL={
 chehra:()=>faceOption(5,0),
 sharir:()=>card(1800,2300,1.6,1.2,-235,{pose:{...POSE.khada,aR:[.3,.26,0],aL:[.3,.34,0]}}),
 bansuri:()=>card(1500,2300,2.2,.655,-880,{pose:POSE.bansuri,e:'leen',sh:1,tree:1,pet:1}),
 kadam:()=>kadamSheet(),
 soch:()=>card(1800,2200,1.6,1.15,-300,{pose:POSE.soch,e:'manohar'}),
 haath:()=>card(1500,1500,2.2,1.55,60-90,{pose:POSE.bansuri,e:'leen'}),
 abhay:()=>card(1800,2200,1.6,1.15,-300,{pose:POSE.abhay,e:'muskaan'}),
 jawline:()=>{const w=900,h=1100,C=mk(w*3,h);[-4.7,0,4.7].forEach((j,i)=>{cv.width=w;cv.height=h;g=cv.getContext('2d');const c=mk(w,h);on(c,()=>tat(1.2,w,h,1.5,520,900,{tree:false,lotus:false,bank:false}));g.filter='blur(9px)';g.drawImage(c,-20,-20,w+40,h+40);g.filter='none';g.save();g.translate(w/2,h/2);g.scale(2.45,2.45);g.translate(0,92);lit(()=>krishna({fit:'vraj',z:2.4,wind:.6,t:1.2,blink:false,exp:EXP.manohar,look:{...LOOK,jaw:j}}),{top:'#FFF4E6',mid:'#F8D2BA',low:'#A48CBC',key:'rgba(255,196,120,.6)',rim:'#FFD09A',rimW:7,floor:h*1.6});g.restore();grade(w,h,{bloom:.2,vig:'#6a5068'});label(['पहले (पतली)','अब (बीच की)','बाद वाली (चौड़ी)'][i],60,1035,58,{box:1});C.getContext('2d').drawImage(cv,i*w,0)});cv.width=w*3;cv.height=h;g=cv.getContext('2d');g.drawImage(C,0,0)}};
