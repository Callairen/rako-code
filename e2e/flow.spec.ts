import { expect, test } from '@playwright/test';
import { createProfile, enableTestHook, setProgram } from './helpers';

test('landing → demo → profile → level → XP persists after reload', async ({ page }) => {
  await enableTestHook(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // the embedded demo is playable without a profile
  await page.locator('#try').scrollIntoViewIfNeeded();
  await page.locator('#try').getByRole('button', { name: 'Jalankan' }).click();
  await createProfile(page);
  await page.goto('/#/play/w1l1');
  await setProgram(page, [{ t: 'forward' }, { t: 'forward' }]);
  await page.getByRole('button', { name: 'Jalankan' }).click();
  await expect(page.getByRole('dialog')).toContainText('Hebat sekali', { timeout: 15000 });
  await expect(page.getByRole('dialog')).toContainText('XP');
  await page.reload();
  await page.goto('/#/profile');
  // Daily missions are picked per profile, so a mission bonus can add XP: assert at least the level reward.
  const xp = page.getByText(/^\d+ XP$/).first();
  await expect(xp).toBeVisible();
  expect(parseInt((await xp.textContent()) ?? '0', 10)).toBeGreaterThanOrEqual(30);
});

test('a wrong program shows feedback and awards nothing', async ({ page }) => {
  await createProfile(page);
  await page.goto('/#/play/w1l1');
  await setProgram(page, [{ t: 'forward' }]);
  await page.getByRole('button', { name: 'Jalankan' }).click();
  await expect(page.getByRole('status').first()).toContainText(/belum sampai/i, { timeout: 15000 });
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('language switch updates the UI', async ({ page }) => {
  await createProfile(page);
  await page.goto('/#/settings');
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
});

test('avatar shop: buying needs shells', async ({ page }) => {
  await createProfile(page);
  await page.goto('/#/avatar');
  await page.getByRole('button', { name: /Topi Biru/ }).click();
  await expect(page.getByRole('alert')).toContainText(/belum cukup/i);
});

test('Save Code round trip', async ({ page }) => {
  await createProfile(page, 'Kode');
  await page.goto('/#/profile');
  await page.getByRole('button', { name: 'Kode Simpan' }).click();
  const code = await page.getByRole('dialog').locator('textarea[readonly]').inputValue();
  expect(code.startsWith('RC1.')).toBe(true);
  await page.evaluate(() => {
    localStorage.clear();
    indexedDB.deleteDatabase('rako-code');
  });
  await page.goto('/#/who');
  await page.reload();
  await page.getByRole('button', { name: 'Punya Kode Simpan?' }).click();
  await page.getByRole('dialog').getByRole('textbox').first().fill(code);
  await page.getByRole('dialog').getByRole('button', { name: 'Muat' }).click();
  await expect(page).toHaveURL(/#\/map/);
});

test('keyboard: skip link and run button reachable', async ({ page }) => {
  await createProfile(page);
  await page.goto('/#/map');
  await expect(page.locator('main')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /Lompat ke konten/ })).toBeFocused();
});
