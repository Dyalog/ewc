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
// Regression: nested inside another eDQ, the pause's event went to the outer
// eDQ's queue, which the resumed eDQ never reads. An application ⎕TRAP cutting
// back through an eDQ left EWC counting it as still running, so every later
// eDQ was treated as nested.
test.describe('DemoDQGap', () => {
  let page: Page;

  const out = () => page.locator('#F1\\.OUT');
  const pings = () => page.locator('#F1\\.PINGS');

  // Click the button that starts the scenario, then run it to the end
  const gapScenario = async (start: string) => {
    await page.locator(start).click();
    await expect(out()).toHaveText('main');
    await expect(pings()).toHaveText('0');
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
  };

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'DQGap', '#F1\\.OUT', 10000);
  });

  test('an event sent between two eDQs is processed by the second, which keeps running', async () => {
    await gapScenario('#F1\\.START');
  });

  test('the same, with both eDQs nested inside another eDQ', async () => {
    await page.locator('#F1\\.OUTER').click();
    await gapScenario('#F5\\.START');
    await page.locator('#F5\\.CLOSE').click();
    await expect(out()).toHaveText('outer ended');
  });

  test('the same, after an application ⎕TRAP has cut back through an eDQ', async () => {
    await page.locator('#F1\\.TRAP').click();
    await page.locator('#F5\\.FAIL').click();
    await expect(out()).toHaveText('trapped');
    await gapScenario('#F1\\.START');
  });
});
