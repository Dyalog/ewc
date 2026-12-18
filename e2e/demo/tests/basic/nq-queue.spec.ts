import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoNQQueue (test-apps/demo/DemoNQQueue.aplf). A callback opens a nested
// eDQ on F2, whose buttons' callbacks queue an event: ⎕NQ on a native Timer,
// or eNQ on another of F2's buttons. As under native ⎕DQ, the nested eDQ
// actions both and runs their callbacks, which report in F1.
//
// Regression (#591): a ⎕NQ'd Timer event was not actioned under such an eDQ.
//
// eNQ also takes a ref to the object, as ⎕NQ does.
// Regression (#592): eNQ took only a name.
test.describe('DemoNQQueue by ref', () => {
  let page: Page;
  const queued = () => page.locator('#F1\\.QUEUED');

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'NQQueue', '#F1\\.BYREF0', 10000);
  });

  test('eNQ by ref queues the event, and the callback runs once', async () => {
    await page.locator('#F1\\.BYREF0').click();
    await expect(queued()).toHaveText('Ref target callback 1: Select');
    await page.waitForTimeout(500);
    await expect(queued()).toHaveText('Ref target callback 1: Select');
  });

  test('1 eNQ by ref runs the callback', async () => {
    await page.locator('#F1\\.BYREF1').click();
    await expect(queued()).toHaveText('Ref target callback 2: Select');
  });
});

test.describe('DemoNQQueue', () => {
  let page: Page;

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'NQQueue', '#F1\\.OPEN', 10000);
    await page.locator('#F1\\.OPEN').click();
    await expect(page.locator('#F2\\.DONE')).toBeVisible();
  });

  test.afterAll(async () => {
    await page.locator('#F2\\.DONE').click();
    await expect(page.locator('#F2\\.DONE')).toHaveCount(0);
  });

  test('⎕NQ on a native Timer from a callback runs the Timer\'s callback', async () => {
    await page.locator('#F2\\.NATIVE').click();
    await expect(page.locator('#F1\\.NATIVE')).toHaveText('Timer callback: Timer');
  });

  // Once, as native ⎕NQ: the client must not report the Select twice
  test('eNQ on an EWC object from a callback runs that object\'s callback, once', async () => {
    await page.locator('#F2\\.QUEUE').click();
    await expect(page.locator('#F1\\.QUEUED')).toHaveText(/^Target callback 1: .*F2\.TARGET.*Select/);
    await page.waitForTimeout(500);
    await expect(page.locator('#F1\\.QUEUED')).toHaveText(/^Target callback 1: /);
  });
});
