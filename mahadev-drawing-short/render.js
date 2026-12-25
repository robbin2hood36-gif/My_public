// node render.js <outdir> stills t1,t2 | node render.js <outdir> <fps> <from> <to>
const{chromium}=require('playwright'),fs=require('fs');const[out,m,a,b]=process.argv.slice(2);
(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.goto('file://'+__dirname+'/index.html');await p.waitForFunction(()=>window.READY===true);if(process.env.EV)await p.evaluate(process.env.EV);
 const L=m==='stills'?a.split(',').map(x=>[+x,`s_${x}.jpg`]):Array.from({length:b-a},(_,i)=>[(+a+i)/+m,`f_${String(+a+i).padStart(5,'0')}.jpg`]);
 for(const[t,n]of L){const d=await p.evaluate(t=>{window.renderFrame(t);return document.getElementById('c').toDataURL('image/jpeg',.95)},t);fs.writeFileSync(out+'/'+n,Buffer.from(d.split(',')[1],'base64'))}
 console.log('done',L.length);await br.close()})();
