import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoChildNames (test-apps/demo/DemoChildNames.aplf). A child object may have
// any name: here r, a, v, n and data, read back through refs.
//
// Regression: EWC's proxy namespaces evaluate names with a function whose own
// locals (r a v n data and two dozen more) shadowed children of the same names.
// A real-world ⎕WC application whose colour map editor draws a Rect named 'c.r'
// died creating it: VALUE ERROR on r, inside the proxy.
test.describe('DemoChildNames', () => {
  let page: Page;

  test.beforeAll(async () => {
    const r = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(r.page, 'ChildNames', '#F1\\.READ', 10000);
  });

  test('children named like the proxy\'s locals are created', async () => {
    for (const n of ['r', 'a', 'v', 'n', 'data']) {
      await expect(page.locator(`[id="F1.${n}"]`)).toHaveText(n);
    }
  });

  test('and read back through refs', async () => {
    await page.locator('#F1\\.READ').click();
    await expect(page.locator('#F1\\.RESULT')).toHaveText('Read: r a v n data');
  });
});
