// Renders the PWA icons from the live Rako component. Usage: node scripts/make-icons.mjs [baseUrl]
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://localhost:5199/';
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const page = await browser.newPage({ viewport: { width: 700, height: 700 } });
await page.goto(base + '#/brand', { waitUntil: 'networkidle' });
await page.waitForSelector('[data-pose="idle"] svg', { timeout: 30000 });
const svg = await page
  .locator('[data-pose="idle"] svg')
  .first()
  .evaluate((el) => el.outerHTML);
for (const [size, name, pad] of [
  [512, 'icon-512.png', 60],
  [192, 'icon-192.png', 22],
  [512, 'icon-maskable-512.png', 110],
]) {
  await page.setContent(
    `<body style="margin:0"><div id="i" style="width:${size}px;height:${size}px;background:#BDE7FF;display:grid;place-items:center"><div style="width:${size - pad * 2}px;height:${size - pad * 2}px">${svg.replace(/width="\d+"/, 'width="100%"').replace(/height="\d+"/, 'height="100%"')}</div></div></body>`,
  );
  await page.locator('#i').screenshot({ path: `public/icons/${name}` });
}
await browser.close();
