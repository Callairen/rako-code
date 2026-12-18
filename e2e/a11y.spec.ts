import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { createProfile } from './helpers';

for (const route of ['/', '/#/map', '/#/play/w1l1', '/#/aquarium', '/#/badges', '/#/settings', '/#/brand']) {
  test(`axe: ${route}`, async ({ page }) => {
    await createProfile(page);
    await page.goto(route);
    await page.waitForTimeout(1500);
    const r = await new AxeBuilder({ page })
      .exclude('.blocklyBlockCanvas') /* Blockly's own widget markup */
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      r.violations.map(
        (v) =>
          `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 140) + ' ' + (n.any[0]?.message ?? '')).join(' | ')}`,
      ),
    ).toEqual([]);
  });
}
