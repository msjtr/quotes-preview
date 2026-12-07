// Usage:
//   node render.js stills 3.5,8,30            -> work/still_<t>.jpg (2160x3840)
//   node render.js seg <A> <B> <out.mp4>      -> frames A..B-1 at 30fps, encoded 4K H.264
'use strict';
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'); const path = require('path');
const FPS = 30, DIR = __dirname;
(async () => {
  const [mode, a1, a2, a3] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text', '--allow-file-access-from-files'] });
  const ctx = await b.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(process.env.DSF||2) });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://127.0.0.1:8765/' + (process.env.PAGE || 'index.html')); await pg.evaluate(() => window.ready);
  const cdp = await ctx.newCDPSession(pg);
  const warm = async (t) => { await pg.evaluate(t => window.render(t), t); await pg.waitForTimeout(400); await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 50 }); await pg.evaluate(t => window.render(t), t); await pg.waitForTimeout(200); };
  const shot = async (q) => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: q, clip: { x: 0, y: 0, width: 1080, height: 1920, scale: +(process.env.DSF||2) } })).data, 'base64');
  if (mode === 'stills') {
    for (const t of a1.split(',').map(Number)) { await warm(t); await pg.evaluate(t => window.render(t), t); await pg.waitForTimeout(30); fs.writeFileSync(path.join(DIR, 'work', `still_${t}.jpg`), await shot(90)); }
  } else {
    const A = +a1, B = +a2, out = a3, tmp = out.replace(/\.mp4$/, '.part.mp4');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-profile:v', 'high', '-level:v', process.env.DSF==='1'?'4.0':'5.1', '-pix_fmt', 'yuv420p',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-g', '60', '-bf', '2', '-r', String(FPS), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    await warm(A / FPS); const t0 = Date.now();
    for (let f = A; f < B; f++) {
      await pg.evaluate(t => window.render(t), f / FPS);
      const buf = await shot(92);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - A) % 60 === 0) console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
    ff.stdin.end();
    const code = await new Promise(r => ff.on('close', r));
    if (code === 0) fs.renameSync(tmp, out); else console.error('ffmpeg failed', code);
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].join(' | '));
  await b.close();
})();
