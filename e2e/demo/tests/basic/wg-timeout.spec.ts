import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoWGTimeout (test-apps/demo/DemoWGTimeout.aplf). WG_TIMEOUT, how long eWG
// waits for the client to answer, is a setting: the demo's Run sets it to 10
// before EWC.Init, and the demo shows the value EWC is using.
//
// Regression: EWC.Init set WG_TIMEOUT←3 unconditionally, so a value made
// before it was lost. A real-world ⎕WC application that draws a large Bitmap
// keeps its client busy for over a second; at 3 s a ⎕WG made meanwhile timed
// out, and the application failed.
test.describe('DemoWGTimeout', () => {
  let page: Page;

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'WGTimeout', '#F1\\.VALUE', 10000);
  });

  test('a WG_TIMEOUT set before EWC.Init is kept', async () => {
    await expect(page.locator('#F1\\.VALUE')).toHaveText('WG_TIMEOUT is 10');
  });
});
