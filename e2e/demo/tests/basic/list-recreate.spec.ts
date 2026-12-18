import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoListRecreate (test-apps/demo/DemoListRecreate.aplf). An object created
// again under a name that has been used before is a new object: what the
// user did to the old one is gone, as it is under ⎕WC.
//
// Regression: the client kept each object's state in localStorage under its
// ID and never dropped it, so a new List answered ⎕WG 'SelItems' with the old
// List's selection - six flags for a List of two. A real-world ⎕WC
// application that reuses one picker Form failed with LENGTH ERROR.
test.describe('DemoListRecreate', () => {
  let page: Page;
  const selected = () => page.locator('#F1\\.SEL');
  const item = (text: string) => page.locator('#F1\\.L').getByText(text, { exact: true });
  const ask = async () => {
    await page.locator('#F1\\.SEL').evaluate((el) => (el.textContent = ''));
    await page.locator('#F1\\.ASK').click();
  };

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'ListRecreate', '#F1\\.AGAIN', 10000);
  });

  test('a click selects in the first List', async () => {
    await item('Four').click();
    await page.locator('#F1\\.ASK').click();
    await expect(selected()).toHaveText('SelItems: 0 0 0 1 0 0');
  });

  test('a List created over it has nothing selected', async () => {
    await page.locator('#F1\\.AGAIN').click();
    await expect(item('France')).toBeVisible();
    await expect(selected()).toHaveText('SelItems: 0 0');
  });

  test('and a click in it selects one of its own two items', async () => {
    await item('England').click();
    await page.locator('#F1\\.ASK').click();
    await expect(selected()).toHaveText('SelItems: 0 1');
  });

  test('a List created after eEX reports the selection it was given', async () => {
    await page.locator('#F1\\.EXPUNGE').click();
    await expect(item('Greece')).toBeVisible();
    await expect(selected()).toHaveText('SelItems: 0 1 0');
  });
});
