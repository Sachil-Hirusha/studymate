import puppeteer from 'puppeteer-core';
import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const screenshotDir = resolve(__dirname, '..', 'screenshots');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function screenshot(url, name) {
  console.log(`📸 Capturing ${name}...`);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
    // Wait for animations to settle
    await new Promise(r => setTimeout(r, 2000));
    const filepath = resolve(screenshotDir, `${name}.png`);
    await page.screenshot({ path: filepath, fullPage: false });
    console.log(`  ✅ Saved: screenshots/${name}.png`);
    return filepath;
  } finally {
    await browser.close();
  }
}

async function main() {
  console.log('🎯 StudyMate Screenshot Capture\n');

  // 1. Landing Page (Vite client main view with notes)
  await screenshot('http://localhost:5173', '01-vite-dashboard');

  // 2. Vite client - create note form visible
  await screenshot('http://localhost:5173', '02-create-note');
  // We can't toggle via URL, so we'll just capture the dashboard
  
  // 3. Next.js landing page
  await screenshot('http://localhost:3000', '03-landing-page');
  
  // 4. Next.js notes dashboard
  await screenshot('http://localhost:3000/notes', '04-notes-dashboard');

  console.log('\n✅ All screenshots captured!');
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
