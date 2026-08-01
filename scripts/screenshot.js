import puppeteer from 'puppeteer-core';
import { mkdirSync, existsSync, statSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const screenshotDir = resolve(__dirname, '..', 'screenshots');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const LANDING_PATH = resolve(__dirname, '..', 'landing', 'index.html');
const WIDTH = 1440;
const HEIGHT = 900;

if (!existsSync(screenshotDir)) {
  mkdirSync(screenshotDir, { recursive: true });
}

function logSaved(name) {
  const bytes = statSync(resolve(screenshotDir, `${name}.png`)).size;
  console.log(`   ✅ Saved: screenshots/${name}.png (${(bytes / 1024).toFixed(0)} KB)`);
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function newPage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT });
  return page;
}

async function gotoPage(browser, url, name, { clickSelector = null, scrollSelector = null, fullPage = false } = {}) {
  const page = await newPage(browser);
  const label = url.startsWith('file:') ? url.split('/').pop() : url;
  console.log(`📸 Capturing: ${name} (${label})`);

  await page.goto(url, { waitUntil: 'networkidle2', timeout: 20000 });
  await sleep(2000);

  // Click a button if selector pattern given
  if (clickSelector) {
    await page.evaluate((sel) => {
      const btns = document.querySelectorAll('button');
      for (const btn of btns) {
        if (btn.textContent && btn.textContent.includes(sel)) {
          btn.click();
          return true;
        }
      }
      return false;
    }, clickSelector);
    await sleep(1500);
  }

  // Scroll to element
  if (scrollSelector) {
    await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    }, scrollSelector);
    await sleep(1000);
  }

  await page.screenshot({ path: resolve(screenshotDir, `${name}.png`), fullPage });
  logSaved(name);
  await page.close();
}

async function main() {
  console.log('🎯 StudyMate Screenshot Capture — 1440×900\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });

  try {
    // 1. Standalone Landing Page (full page hero + features)
    await gotoPage(browser, `file://${LANDING_PATH}`, '01-landing-page', { fullPage: true });

    // 2. Next.js Marketing Landing Page (full page)
    await gotoPage(browser, 'http://localhost:3000', '02-nextjs-landing', { fullPage: true });

    // 3. Next.js Notes Dashboard
    await gotoPage(browser, 'http://localhost:3000/notes', '03-notes-dashboard', { fullPage: true });

    // 4. Vite Client Dashboard (light mode, with notes loaded)
    await gotoPage(browser, 'http://localhost:5173', '04-vite-dashboard', { fullPage: true });

    // 5. Vite Client — Click "＋ New Note" to open the create form
    await gotoPage(browser, 'http://localhost:5173', '05-vite-create-note', { clickSelector: '＋ New Note', fullPage: true });

    // 6. Vite Client — Toggle dark mode (click 🌙)
    await gotoPage(browser, 'http://localhost:5173', '06-vite-dark-mode', { clickSelector: '🌙', fullPage: true });

    // 7. Standalone Landing Page — FAQ section scrolled into view
    await gotoPage(browser, `file://${LANDING_PATH}`, '07-landing-faq', { scrollSelector: '.faq-section, #faq, [class*="faq"]' });

    console.log('\n✅ All 7 screenshots captured successfully!');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
