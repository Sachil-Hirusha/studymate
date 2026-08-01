import { execSync } from 'child_process';
import { mkdirSync, existsSync, rmSync, writeFileSync, readdirSync, readFileSync, statSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const framesDir = resolve(root, 'demo-frames');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ffmpeg = resolve(root, 'node_modules', '@ffmpeg-installer', 'win32-x64', 'ffmpeg.exe');
const LANDING = resolve(root, 'landing', 'index.html');
const README = resolve(root, 'README.md');
const OUT = resolve(root, 'demo-video.mp4');

const W = 1440, H = 900, FPS = 8;

if (existsSync(framesDir)) rmSync(framesDir, { recursive: true });
mkdirSync(framesDir, { recursive: true });

let fi = 0;
const snap = p => p.screenshot({ path: resolve(framesDir, `f_${String(fi++).padStart(5,'0')}.png`) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const f = async (p, ms = 300) => { await snap(p); await wait(ms); };
const fN = async (p, n, ms = 250) => { for (let i=0;i<n;i++) { await snap(p); await wait(ms); } };

async function scroll(p, px, steps = 10, ms = 100) {
  for (let i = 0; i < steps; i++) {
    await p.evaluate(x => window.scrollBy(0, x), px / steps);
    await snap(p); await wait(ms);
  }
}

async function click(p, text) {
  await p.evaluate(t => {
    for (const el of document.querySelectorAll('button, a, summary')) {
      if (el.textContent && el.textContent.includes(t)) { el.click(); return; }
    }
  }, text);
  await wait(600);
}

async function type(p, target, text, ms = 50) {
  // target can be a string selector or an ElementHandle
  const el = typeof target === 'string' ? await p.$(target) : target;
  if (!el) return;
  for (const ch of text) {
    await el.type(ch, { delay: 3 });
    await snap(p); await wait(ms);
  }
}

async function main() {
  console.log('🎬 StudyMate Demo Video\n');

  const b = await puppeteer.launch({
    executablePath: CHROME, headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  try {
    const p = await b.newPage();
    await p.setViewport({ width: W, height: H });

    // 1. README
    console.log('📖 [1/10] README.md');
    const md = readFileSync(README, 'utf-8');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0}body{font:14px/1.7 'Cascadia Code',Consolas,monospace;background:#0d1117;color:#c9d1d9;padding:50px 70px;white-space:pre-wrap}
</style></head><body>${md.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</body></html>`;
    const hf = resolve(framesDir, '_readme.html');
    writeFileSync(hf, html);
    await p.goto(`file://${hf}`, { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(1500);
    await fN(p, 6, 350);
    await scroll(p, 100, 15, 100);
    await fN(p, 6, 300);
    await scroll(p, 150, 20, 80);
    await fN(p, 6, 300);
    await scroll(p, 200, 20, 80);
    await fN(p, 6, 300);

    // 2. Landing Hero
    console.log('🏠 [2/10] Landing Hero');
    await p.goto(`file://${LANDING}`, { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(2500);
    await fN(p, 10, 250);

    // 3. Features + FAQ
    console.log('📋 [3/10] Features & FAQ');
    await scroll(p, 80, 12, 100);
    await fN(p, 4, 250);
    await click(p, 'What is');
    await fN(p, 8, 250);
    await scroll(p, 200, 15, 100);
    await fN(p, 6, 250);

    // 4. Next.js Landing
    console.log('🌐 [4/10] Next.js Landing');
    await p.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(2000);
    await fN(p, 8, 300);

    // 5. Next.js Dashboard
    console.log('📊 [5/10] Next.js Dashboard');
    await p.goto('http://localhost:3000/notes', { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(2000);
    await fN(p, 8, 300);

    // 6. Vite Dashboard
    console.log('⚛️ [6/10] Vite Dashboard');
    await p.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(2500);
    await fN(p, 8, 250);

    // 7. Create Note
    console.log('📝 [7/10] Create Note');
    await click(p, 'New Note');
    await fN(p, 6, 250);
    const inp = await p.$$('input');
    if (inp.length > 0) { await inp[0].click(); await wait(200); await type(p, inp[0], 'React Hooks Guide', 45); }
    await fN(p, 3, 200);
    if (inp.length > 1) { await inp[1].click(); await wait(200); await type(p, inp[1], 'Computer Science', 35); }
    await fN(p, 3, 200);
    const ta = await p.$('textarea');
    if (ta) { await ta.click(); await wait(200); await type(p, ta, 'React hooks — useState, useEffect, useContext, and custom hooks...', 25); }
    await fN(p, 6, 300);

    // 8. Dark Mode
    console.log('🌙 [8/10] Dark Mode');
    await p.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(2000);
    await fN(p, 4, 250);
    await click(p, '🌙');
    await fN(p, 8, 250);
    await click(p, '☀️');
    await fN(p, 4, 250);

    // 9. Search
    console.log('🔍 [9/10] Search');
    const si = await p.$('input[placeholder*="earch" i]');
    if (si) { await si.click(); await wait(200); await type(p, si, 'React', 45); }
    await fN(p, 8, 250);
    if (si) { await si.click({ clickCount: 3 }); await p.keyboard.press('Backspace'); await wait(400); }
    await fN(p, 4, 300);

    // 10. Final
    console.log('🎯 [10/10] Final Overview');
    await p.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(2000);
    await fN(p, 12, 300);

    console.log(`\n✅ ${fi} frames`);
  } finally { await b.close(); }

  // Compile
  console.log('\n🎥 Compiling MP4...');
  const files = readdirSync(framesDir).filter(x => x.endsWith('.png')).sort();
  const list = files.map(x => `file '${resolve(framesDir, x).replace(/\\/g, '/')}'`).join('\n');
  writeFileSync(resolve(framesDir, 'frames.txt'), list);

  execSync(
    `"${ffmpeg}" -y -framerate ${FPS} -i "${resolve(framesDir, 'f_%05d.png')}" -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -vf "scale=${W}:${H},format=yuv420p" "${OUT}"`,
    { stdio: 'inherit', cwd: root }
  );
  rmSync(framesDir, { recursive: true });
  const sz = (statSync(OUT).size / (1024 * 1024)).toFixed(1);
  console.log(`\n✅ demo-video.mp4 (${sz} MB) ready!`);
}

main().catch(e => { console.error('❌', e.message); process.exit(1); });
