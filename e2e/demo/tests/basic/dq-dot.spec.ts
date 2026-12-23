import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage, connectToEWC, findEWCPage, isBrowserMode } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoDQDot (test-apps/demo/DemoDQDot.aplf). eDQ'.' waits on every object,
// as ⎕DQ'.' does, and returns the event of one whose callback is 1.
//
// Regression (Desktop mode only): eDQ also DQs each Form's HTMLRenderer, and
// chose them by the classes of the names it was given. '.' names no object,
// so there were no classes: VALUE ERROR in ∆DQ, and a real-world ⎕WC
// application whose main loop is ⎕DQ'.' stopped dead (without a session to
// show the error, the interpreter went with it). In Browser mode there are
// no HTMLRenderers, and this passed before the fix as well.
test.describe('DemoDQDot', () => {
  let page: Page;
  const result = () => page.locator('#F1\\.RESULT');

  test.beforeAll(async () => {
    if (isBrowserMode()) {
      const r = await connectAndFindEWCPage(CDP_PORT);
      page = await navigateToDemo(r.page, 'DQDot', '#F1\\.GO', 10000);
      return;
    }
    // Desktop mode, where the bug was: the menu's window is titled "EWC Demos", and the demo's
    // Form replaces it, titled with its Caption
    const menu = await findEWCPage(await connectToEWC(CDP_PORT), 'EWC Demos');
    await menu.locator('[role="combobox"][id$=".MENU"]').first().click();
    await menu.getByRole('option', { name: 'DQDot', exact: true }).click().catch(() => {});
    await expect.poll(async () => {
      try { page = await findEWCPage(await connectToEWC(CDP_PORT), 'DQ dot'); return true; } catch { return false; }
    }, { timeout: 10000 }).toBe(true);
    await expect(page.locator('#F1\\.GO')).toBeVisible();
  });

  test("eDQ'.' returns the event of an object whose callback is 1", async () => {
    await page.locator('#F1\\.GO').click();
    await expect(result()).toHaveText("Waiting in eDQ '.'");
    await page.locator('#F1\\.DONE').click();
    await expect(result()).toHaveText("eDQ '.' returned F1.DONE Select");
  });
});
