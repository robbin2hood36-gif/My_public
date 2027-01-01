// node snap.cjs <entry.js> <out.jpg> <W> <H> <json shots>   -> contact strip of test views
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), es = require('esbuild');
(async () => {
  const [, , entry, out, W, H, shots] = process.argv, root = __dirname; es.buildSync({ entryPoints: [path.join(root, entry)], bundle: true, outfile: path.join(root, `build/view_${process.pid}.js`), logLevel: 'error' });
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<meta charset=utf8><body style="margin:0"><script src="build/view_' + process.pid + '.js"></script>'); } fs.readFile(path.join(root, u), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.setDefaultTimeout(0); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (/error|warn/i.test(m.type())) console.log(m.type(), m.text().slice(0, 900)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.evaluate(([w, h]) => init(w, h), [+W, +H]); const S = JSON.parse(shots), imgs = [];
  for (const s of S) { const d = await p.evaluate(s => shot(s), s); imgs.push(d); console.log('ms', Math.round(await p.evaluate(() => window.ms))); }
  const strip = await p.evaluate(async ([imgs, w, h]) => { const c = document.createElement('canvas'); c.width = w * imgs.length; c.height = h; const g = c.getContext('2d'); for (let i = 0; i < imgs.length; i++) { const m = new Image(); m.src = imgs[i]; await m.decode(); g.drawImage(m, i * w, 0); } return c.toDataURL('image/jpeg', .92); }, [imgs, +W, +H]);
  fs.writeFileSync(out, Buffer.from(strip.split(',')[1], 'base64')); await b.close(); srv.close(); fs.rmSync(path.join(root, `build/view_${process.pid}.js`), { force: true });
})().catch(e => { console.error(e); process.exit(1); });
