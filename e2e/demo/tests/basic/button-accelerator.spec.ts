import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoButtonAccelerator (test-apps/demo/DemoButtonAccelerator.aplf). In a
// Button's Caption "&" is not shown: it marks the next character as the
// accelerator, which ⎕WC underlines - for a check box and a radio button as
// for a push button.
//
// Regression: only a push button did so. A check box showed its Caption as
// written, so a real-world ⎕WC application's dialogs read "&Lock other users".
test.describe('DemoButtonAccelerator', () => {
  let page: Page;

  // The caption is the label beside the box for Check and Radio, the button itself for Push
  const caption = (name: string) =>
    page.locator(`label[for="F1.${name}"], [id="F1.${name}"]:not(input)`).first();

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'ButtonAccelerator', '#F1\\.PUSH', 10000);
  });

  for (const [name, text, key] of [
    ['PUSH', 'OK', 'O'],
    ['CHECK', 'Lock other users', 'L'],
    ['RADIO', 'Sort by Date', 'D'],
  ]) {
    test(`${name}: the caption has no "&" and ${key} is underlined`, async () => {
      await expect(caption(name)).toHaveText(text);
      await expect(caption(name).locator('u')).toHaveText(key);
    });
  }

  test('a caption without "&" is left as it is', async () => {
    await expect(caption('PLAIN')).toHaveText('Without Booking');
    await expect(caption('PLAIN').locator('u')).toHaveCount(0);
  });
});
