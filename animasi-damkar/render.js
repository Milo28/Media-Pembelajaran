// Render animasi ke MP4 1080x1920, 24 fps, dengan voice over, musik, dan efek suara.
// Butuh: Node.js, paket `playwright` (dengan Chromium), dan ffmpeg di PATH.
//   node render.js                       -> sehari-jadi-damkar.mp4 (dengan subtitle)
//   node render.js --tanpa-subtitle      -> sehari-jadi-damkar-tanpa-subtitle.mp4
//   node render.js --voice-over          -> voice-over.mp3 (hanya suara Bang Raka, sudah di posisinya)
//   node render.js nama-file.mp4         -> nama keluaran sendiri
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

(async () => {
  const args = process.argv.slice(2);
  const noSub = args.includes('--tanpa-subtitle');
  const out = path.resolve(args.find(a => a.endsWith('.mp4')) ||
    path.join(__dirname, noSub ? 'sehari-jadi-damkar-tanpa-subtitle.mp4' : 'sehari-jadi-damkar.mp4'));

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.evaluate(() => Promise.all([
    document.fonts.load('700 64px Fredoka'), document.fonts.load('600 64px Poppins'), document.fonts.load('500 34px Poppins')
  ]).catch(() => {}));
  await page.evaluate(o => window.ANIM.renderMode(o), { sub: !noSub });
  if (args.includes('--voice-over')) {
    const wav = path.join(os.tmpdir(), `damkar-vo-${process.pid}.wav`), mp3 = path.join(__dirname, 'voice-over.mp3');
    fs.writeFileSync(wav, Buffer.from(await page.evaluate(() => window.ANIM.renderAudio({ stem: 'vo' })), 'base64'));
    await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100',
      '-c:a', 'libmp3lame', '-b:a', '160k', mp3], { stdio: 'inherit' }).on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
    fs.unlinkSync(wav); await browser.close(); console.log('Selesai:', mp3); return;
  }
  const frames = await page.evaluate(() => window.ANIM.frames);

  console.log('Merender audio...');
  const wav = path.join(os.tmpdir(), `damkar-audio-${process.pid}.wav`);
  fs.writeFileSync(wav, Buffer.from(await page.evaluate(() => window.ANIM.renderAudio()), 'base64'));

  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-i', wav,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '24',
    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg keluar dengan kode ' + c))));

  for (let f = 0; f < frames; f++) {
    await page.evaluate(i => window.ANIM.frame(i), f);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 120 === 0) console.log(`frame ${f}/${frames}`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
  fs.unlinkSync(wav);
  console.log('Selesai:', out);
})().catch(e => { console.error(e); process.exit(1); });
