import puppeteer from 'puppeteer-core';
import { mkdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const screenshotDir = resolve(__dirname, '..', 'screenshots');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

// Ensure screenshots directory exists
if (!existsSync(screenshotDir)) {
  mkdirSync(screenshotDir, { recursive: true });
}

async function screenshot(page, name, options = {}) {
  const { fullPage = false, delay = 2500 } = options;
  console.log(`   Waiting ${delay}ms for content to render...`);
  await new Promise(r => setTimeout(r, delay));
  const filepath = resolve(screenshotDir, `${name}.png`);
  await page.screenshot({ path: filepath, fullPage });
  console.log(`   ✅ Saved: screenshots/${name}.png (${(await import('fs')).statSync(filepath).size} bytes)`);
}

async function main() {
  console.log('🎯 StudyMate Screenshot Capture\n');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    // ─── 1. Landing Page (standalone HTML) ───────────────────
    console.log('📸 [1/6] Landing Page');
    const page1 = await browser.newPage();
    await page1.setViewport({ width: 1280, height: 800 });
    const landingPath = resolve(__dirname, '..', 'landing', 'index.html');
    await page1.goto(`file://${landingPath}`, { waitUntil: 'networkidle0', timeout: 15000 });
    await screenshot(page1, '01-landing-page', { delay: 3000 });
    await page1.close();

    // ─── 2. Next.js Landing Page ─────────────────────────────
    console.log('📸 [2/6] Next.js Landing');
    const page2 = await browser.newPage();
    await page2.setViewport({ width: 1280, height: 800 });
    await page2.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 15000 });
    await screenshot(page2, '02-nextjs-landing', { delay: 3000 });
    await page2.close();

    // ─── 3. Next.js Notes Dashboard ──────────────────────────
    console.log('📸 [3/6] Next.js Notes Dashboard');
    const page3 = await browser.newPage();
    await page3.setViewport({ width: 1280, height: 800 });
    await page3.goto('http://localhost:3000/notes', { waitUntil: 'networkidle0', timeout: 15000 });
    await screenshot(page3, '03-notes-dashboard', { delay: 3000 });
    await page3.close();

    // ─── 4. Vite Dashboard (light mode) ──────────────────────
    console.log('📸 [4/6] Vite Client Dashboard');
    const page4 = await browser.newPage();
    await page4.setViewport({ width: 1280, height: 900 });
    await page4.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 15000 });
    await screenshot(page4, '04-vite-dashboard', { delay: 3000 });
    await page4.close();

    // ─── 5. Vite Dashboard with Create Note form open ────────
    console.log('📸 [5/6] Vite Client — Create Note Form');
    const page5 = await browser.newPage();
    await page5.setViewport({ width: 1280, height: 900 });
    await page5.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 15000 });
    // Find and click any "New Note" / "Add" / "Create" button
    await page5.evaluate(() => {
      const buttons = document.querySelectorAll('button');
      for (const btn of buttons) {
        if (btn.textContent && (btn.textContent.includes('New') || btn.textContent.includes('Add') || btn.textContent.includes('Create'))) {
          btn.click();
          break;
        }
      }
    });
    await screenshot(page5, '05-vite-create-note', { delay: 2000 });
    await page5.close();

    // ─── 6. Vite Dashboard (dark mode) ───────────────────────
    console.log('📸 [6/6] Vite Client Dark Mode');
    const page6 = await browser.newPage();
    await page6.setViewport({ width: 1280, height: 900 });
    await page6.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 15000 });
    // Toggle dark mode by clicking the theme toggle button (☀️/🌙)
    await page6.evaluate(() => {
      const buttons = document.querySelectorAll('button');
      for (const btn of buttons) {
        if (btn.textContent && (btn.textContent.includes('🌙') || btn.textContent.includes('☀️') || btn.textContent.includes('Dark') || btn.textContent.includes('Light'))) {
          btn.click();
          break;
        }
      }
    });
    await screenshot(page6, '06-vite-dark-mode', { delay: 2000 });
    await page6.close();

    // ─── 7. Bonus: Standalone landing page FAQ ────────────────
    console.log('📸 [7/7] Landing Page — FAQ section');
    const page7 = await browser.newPage();
    await page7.setViewport({ width: 1280, height: 900 });
    await page7.goto(`file://${landingPath}`, { waitUntil: 'networkidle0', timeout: 15000 });
    // Scroll down to FAQ section
    await page7.evaluate(() => {
      const faq = document.querySelector('#faq, .faq, [class*="faq"], [id*="faq"]');
      if (faq) faq.scrollIntoView({ behavior: 'instant' });
    });
    await screenshot(page7, '07-landing-faq', { delay: 2000 });
    await page7.close();

    console.log('\n✅ All 7 screenshots captured successfully!');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  console.error(err.stack);
  process.exit(1);
});
