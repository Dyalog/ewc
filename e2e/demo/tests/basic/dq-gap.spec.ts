import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoDQGap (test-apps/demo/DemoDQGap.aplf). F3's eDQ ends (action 1) so a
// sub-form F4 can be eDQ'd; after F4 closes there is a pause with no eDQ
// running before eDQ F3 resumes. As with native ⎕DQ, an F3 event sent during
// that pause is processed by the resumed eDQ, which carries on running.
//
// Regression (#604): ∆DQ decided every form it was DQing had gone and returned.
test.describe('DemoDQGap', () => {
  let page: Page;

  const out = () => page.locator('#F1\\.OUT');
  const pings = () => page.locator('#F1\\.PINGS');

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'DQGap', '#F1\\.OUT', 10000);
  });

  test('an event sent between two eDQs is processed by the second, which keeps running', async () => {
    await page.locator('#F1\\.START').click();
    await expect(out()).toHaveText('main');
    await page.locator('#F3\\.PING').click();
    await expect(pings()).toHaveText('1');

    await page.locator('#F3\\.SUB').click();
    await expect(out()).toHaveText('sub');
    await page.locator('#F4\\.OK').click();
    await expect(out()).toHaveText('gap');
    await page.locator('#F3\\.PING').click();

    await expect(out()).toHaveText('main');
    await expect(pings()).toHaveText('2');
    await page.locator('#F3\\.PING').click();
    await expect(pings()).toHaveText('3');
    await expect(out()).toHaveText('main');

    await page.locator('#F3\\.END').click();
    await expect(out()).toHaveText('ended');
  });
});
