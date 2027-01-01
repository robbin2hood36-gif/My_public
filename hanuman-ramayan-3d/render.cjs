// node render.cjs <framesDir> <W> <H> [workers=4] [step=1] [from=0] [to=TOTAL]
// Resumable: only missing frames are made. Each worker is its own browser; a stuck or crashed worker is restarted.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), es = require('esbuild');
const [, , dir, W, H, N = 4, STEP = 1, A = 0, B = 1e9] = process.argv, root = __dirname, FPS = 24, name = i => path.join(dir, `f${String(i).padStart(5, '0')}.jpg`);
(async () => {
  fs.mkdirSync(dir, { recursive: true }); es.buildSync({ entryPoints: [path.join(root, 'src/film.js')], bundle: true, outfile: path.join(dir, 'film.bundle.js'), logLevel: 'error' });
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<meta charset=utf8><body style="margin:0"><script src="/film.bundle.js"></script>'); } fs.readFile(u === '/film.bundle.js' ? path.join(dir, u) : path.join(root, u), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.end(d); }); }).listen(0);
  const total = Math.round(66 * FPS), todo = []; for (let i = Math.round(A * FPS); i < Math.min(total, Math.round(B * FPS)); i += +STEP) if (!fs.existsSync(name(i)) || fs.statSync(name(i)).size < 3000) todo.push(i);
  let made = 0, fails = 0; const t0 = Date.now(), all = todo.length; console.log('todo', all);
  // neighbouring frames in blocks keep one worker in one set
  const next = () => todo.splice(0, 12);
  const worker = async () => { while (todo.length) { let b, mine = []; try { b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.setDefaultTimeout(0); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.evaluate(([w, h]) => init(w, h), [+W, +H]);
      while ((mine = next()).length) while (mine.length) { const i = mine[0], d = await Promise.race([p.evaluate(t => shot({ t, q: .95 }), i / FPS), new Promise((_, j) => setTimeout(() => j(new Error('timeout frame ' + i)), 120000))]); fs.writeFileSync(name(i) + '.tmp', Buffer.from(d.split(',')[1], 'base64')); fs.renameSync(name(i) + '.tmp', name(i)); mine.shift(); if (++made % 24 === 0) { const s = (Date.now() - t0) / 1000; console.log(`${made}/${all} ${(s / made).toFixed(2)} s/frame, left ${Math.round(s / made * (all - made) / 60)} min`); } }
    } catch (e) { console.log('RETRY', e.message.slice(0, 200)); todo.unshift(...mine); if (++fails > 12) throw new Error('too many failures'); } finally { await b?.close().catch(() => {}); } } };
  await Promise.all([...Array(+N)].map(worker)); srv.close(); console.log('COMPLETE', made, 'frames in', Math.round((Date.now() - t0) / 1000), 's'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
