// node render.js <outdir> stills t1,t2 | node render.js <outdir> <fps> <from> <to> | node render.js <outdir> sheet | node render.js <outdir> parts
const{chromium}=require('playwright'),fs=require('fs');const[out,m,a,b]=process.argv.slice(2);const sv=(n,d)=>fs.writeFileSync(out+'/'+n,Buffer.from(d.split(',')[1],'base64'));
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.goto('file://'+__dirname+'/index.html#'+(process.env.FILM||'vraj'),{timeout:180000});await p.waitForFunction(()=>window.READY===true,null,{timeout:180000});
 if(m==='sheet'){sv('krishna-sheet.png',await p.evaluate(()=>{sheet();return cv.toDataURL('image/png')}))}
 else if(m==='looks'){for(let i=0;i<5;i++)sv(`krishna-chehra-${i+1}.png`,await p.evaluate(i=>{faceOption(i);return cv.toDataURL('image/png')},i))}
 else if(m==='poshak')sv('krishna-poshak.png',await p.evaluate(()=>{poshak();return cv.toDataURL('image/png')}))
 else if(m==='page'){for(const[n,c]of[['krishna-manga-page.png',1],['krishna-manga-page-ink.png',0]])sv(n,await p.evaluate(c=>{mangaPage(c);return cv.toDataURL('image/png')},c))}
 else if(m==='parts'){fs.mkdirSync(out+'/parts',{recursive:true});for(const n of await p.evaluate(()=>Object.keys(SPR)))sv('parts/'+n+'.png',await p.evaluate(n=>SPR[n].c.toDataURL('image/png'),n));
  for(const[q,e]of[['khada','shaant'],['chakra','krodh'],['yuddh','krodh'],['abhay','muskaan'],['dhanush','krodh']])sv('krishna-'+q+'.png',await p.evaluate(([q,e])=>{const c=mk(1500,2000);on(c,()=>{const D=q==='dhanush';g.translate(D?520:750,D?620:540);g.scale(.56,.56);krishna({side:D,t:1.2,blink:false,exp:EXP[e],pose:POSE[q],z:.56});if(D)bowPose(POSE[q],1.2,{})});return c.toDataURL('image/png')},[q,e]))}
 else{const L=m==='stills'?a.split(',').map(x=>[+x,`s_${x}.jpg`]):Array.from({length:b-a},(_,i)=>[(+a+i)/+m,`f_${String(+a+i).padStart(5,'0')}.jpg`]);for(const[t,n]of L)sv(n,await p.evaluate(t=>{window.renderFrame(t);return cv.toDataURL('image/jpeg',.95)},t))}
 console.log('done');await br.close()})();
