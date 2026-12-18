import type { Page } from '@playwright/test';

/** Creates a profile through the real onboarding wizard. */
export async function createProfile(page: Page, name = 'Tester') {
  await page.addInitScript(() => {
    (window as unknown as { __RAKO_TEST__: boolean }).__RAKO_TEST__ = true;
  });
  await page.goto('/#/start');
  await page.getByRole('textbox').fill(name);
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /Lanjut|Next/ }).click();
  await page.getByRole('button', { name: /Lewati|Skip/ }).click();
  await page.waitForURL(/world\/1\/intro/);
}

/** Loads a program into the Blockly editor through the test hook. */
export async function setProgram(page: Page, program: unknown[]) {
  await page.waitForFunction(() => (window as unknown as { __rakoEditor?: unknown }).__rakoEditor, null, {
    timeout: 20000,
  });
  await page.evaluate(
    (p) =>
      (window as unknown as { __rakoEditor: { setProgram: (x: unknown[]) => void } }).__rakoEditor.setProgram(
        p,
      ),
    program,
  );
}

/** Must run before the first navigation so the editor exposes its test hook. */
export async function enableTestHook(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __RAKO_TEST__: boolean }).__RAKO_TEST__ = true;
  });
}
