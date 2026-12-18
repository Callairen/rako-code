// Usage: node scripts/shot.mjs <url> <out.(png|jpg)> [width] [height] [fullPage] [selector]
import { chromium } from '@playwright/test';
const [url, out, w = '1200', h = '800', full = 'true', sel] = process.argv.slice(2);
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', (e) => console.error('PAGEERROR', e.message));
page.on('console', (m) => m.type() === 'error' && console.error('CONSOLE', m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
const opts = { path: out, ...(out.endsWith('.jpg') ? { type: 'jpeg', quality: 55 } : {}) };
if (sel) await page.locator(sel).first().screenshot(opts);
else await page.screenshot({ ...opts, fullPage: full === 'true' });
await browser.close();
