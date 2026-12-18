import { expect, test } from '@playwright/test';

/** Visual snapshot of every Rako pose: guards the mascot's silhouette and lineless look. */
test('Rako poses snapshot', async ({ page }) => {
  await page.goto('/#/brand');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const grid = page.locator('#poses + ul');
  await expect(grid).toBeVisible();
  await expect(grid).toHaveScreenshot('rako-poses.png', { maxDiffPixelRatio: 0.02, animations: 'disabled' });
});
