/* global window */
// Generates README screenshots. Usage: node scripts/screenshots.mjs [baseUrl]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const base = process.argv[2] ?? 'http://localhost:5173/';
mkdirSync('docs/screenshots', { recursive: true });
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.addInitScript(() => {
  window.__RAKO_TEST__ = true;
});
const page = await ctx.newPage();
const shot = async (name, full = false) => {
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: full });
};

await page.goto(base, { waitUntil: 'networkidle' });
await shot('landing');
await page.goto(base + '#/about', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /profil demo|demo profile/i }).click();
await page.waitForURL(/map/);
await shot('map', true);
await page.goto(base + '#/play/w2l4', { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__rakoEditor);
await page.evaluate(() =>
  window.__rakoEditor.setProgram([
    { t: 'repeat', n: { t: 'num', v: 4 }, body: [{ t: 'forward' }, { t: 'collect' }] },
  ]),
);
await shot('play');
await page.goto(base + '#/aquarium', { waitUntil: 'networkidle' });
await shot('aquarium');
await page.goto(base + '#/avatar', { waitUntil: 'networkidle' });
await shot('avatar');
await page.goto(base + '#/badges', { waitUntil: 'networkidle' });
await shot('badges', true);
await browser.close();
