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

    // 1. README — rendered as proper styled HTML
    console.log('📖 [1/10] README.md');
    const md = readFileSync(README, 'utf-8');
    // Convert basic markdown to styled HTML
    let readmeHTML = md
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      // Headings
      .replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      // Code blocks
      .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
      // Inline code
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      // Bold and italic
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
      // Images → placeholder
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<div class="img-placeholder">📸 $1</div>')
      // Horizontal rules
      .replace(/^---$/gm, '<hr>')
      // Unordered lists
      .replace(/^- (.+)$/gm, '<li>$1</li>')
      // Blockquotes
      .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
      // Table rows
      .replace(/^\|(.+)\|$/gm, (match) => {
        const cells = match.split('|').filter(c => c.trim());
        const isHeader = cells.some(c => /^[-: ]+$/.test(c.trim()));
        if (isHeader) return '';
        const tag = match.includes('---') ? '' : 'tr';
        if (!tag) return '';
        return `<tr>${cells.map(c => {
          const isTh = c.trim().startsWith('**');
          return isTh ? `<th>${c.trim().replace(/\*\*/g,'')}</th>` : `<td>${c.trim()}</td>`;
        }).join('')}</tr>`;
      })
      // Paragraphs (lines that aren't HTML tags)
      .replace(/^(?!<[a-z/]|$)(.+)$/gm, '<p>$1</p>');

    // Wrap tables
    readmeHTML = readmeHTML.replace(/(<tr>[\s\S]*?<\/tr>)+/g, '<table>$&</table>');
    // Wrap list items
    readmeHTML = readmeHTML.replace(/(<li>[\s\S]*?<\/li>)+/g, '<ul>$&</ul>');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',system-ui,-apple-system,sans-serif;background:linear-gradient(180deg,#0d1117 0%,#161b22 100%);color:#e6edf3;padding:60px 80px;line-height:1.8;min-height:100vh}
h1{font-size:2.4em;color:#f0f6fc;border-bottom:2px solid #30363d;padding-bottom:16px;margin-bottom:28px;background:linear-gradient(90deg,#58a6ff,#a371f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;border-bottom:2px solid #30363d}
h2{font-size:1.5em;color:#f0f6fc;margin:36px 0 14px;padding-bottom:8px;border-bottom:1px solid #21262d}
h3{font-size:1.15em;color:#f0f6fc;margin:20px 0 8px}
p{margin:10px 0;color:#c9d1d9}
code{background:#161b22;padding:2px 8px;border-radius:4px;color:#ffa657;font-size:0.9em}
pre{background:#161b22;padding:18px 22px;border-radius:10px;border:1px solid #30363d;overflow-x:auto;margin:14px 0}
pre code{background:none;padding:0;color:#c9d1d9;font-size:0.85em}
table{border-collapse:collapse;width:100%;margin:14px 0;border-radius:8px;overflow:hidden}
th,td{border:1px solid #30363d;padding:10px 16px;text-align:left}
th{background:#161b22;color:#f0f6fc;font-weight:600}
td{color:#c9d1d9}
a{color:#58a6ff;text-decoration:none}
strong{color:#f0f6fc;font-weight:700}
em{color:#8b949e}
ul,ol{padding-left:28px;margin:10px 0}
li{color:#c9d1d9;margin:6px 0;padding:2px 0}
blockquote{border-left:3px solid #58a6ff;padding:10px 18px;margin:14px 0;color:#8b949e;background:rgba(88,166,255,0.05);border-radius:0 6px 6px 0}
hr{border:none;border-top:1px solid #21262d;margin:24px 0}
.img-placeholder{background:linear-gradient(135deg,#161b22,#21262d);border:2px dashed #30363d;border-radius:10px;padding:30px;text-align:center;color:#8b949e;font-size:1.1em;margin:14px 0}
</style></head><body>${readmeHTML}</body></html>`;
    const hf = resolve(framesDir, '_readme.html');
    writeFileSync(hf, html);
    await p.goto(`file://${hf}`, { waitUntil: 'networkidle0', timeout: 15000 });
    await wait(2000);
    await fN(p, 8, 350);
    await scroll(p, 100, 15, 100);
    await fN(p, 6, 300);
    await scroll(p, 180, 20, 80);
    await fN(p, 6, 300);
    await scroll(p, 250, 25, 80);
    await fN(p, 6, 300);
    await scroll(p, 300, 25, 80);
    await fN(p, 8, 300);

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
    `"${ffmpeg}" -y -framerate ${FPS} -i "${resolve(framesDir, 'f_%05d.png')}" -vf "scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,format=yuv420p" -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -movflags +faststart "${OUT}"`,
    { stdio: 'inherit', cwd: root }
  );
  rmSync(framesDir, { recursive: true });
  const sz = (statSync(OUT).size / (1024 * 1024)).toFixed(1);
  console.log(`\n✅ demo-video.mp4 (${sz} MB) ready!`);
}

main().catch(e => { console.error('❌', e.message); process.exit(1); });
