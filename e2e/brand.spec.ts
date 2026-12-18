import { expect, test } from '@playwright/test';

/** Visual snapshot of every Rako pose: guards the mascot's silhouette and lineless look. Only the SVG art is compared (no text), so the baseline is OS-independent. */
test('Rako poses snapshot', async ({ page }) => {
  await page.goto('/#/brand');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const items = page.locator('#poses + ul > li');
  await expect(items.first()).toBeVisible();
  const count = await items.count();
  expect(count).toBe(10);
  for (let i = 0; i < count; i++) {
    const pose = await items.nth(i).getAttribute('data-pose');
    await expect(items.nth(i).locator('svg')).toHaveScreenshot(`rako-${pose}.png`, {
      maxDiffPixelRatio: 0.03,
      animations: 'disabled',
    });
  }
});
