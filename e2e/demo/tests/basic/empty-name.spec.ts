import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoEmptyName (test-apps/demo/DemoEmptyName.aplf). To ⎕WG, ⎕WS and ⎕NQ an
// empty name is the object the code is running in: the Form inside the Form's
// namespace, Root in #. The demo's button uses eWG, eWS and eNQ that way.
//
// Regression: the covers took '' for the name of a missing object and
// signalled "Not a EWC object: #.", so a real-world ⎕WC application that
// sets Root's Caption through an empty name could not open three screens.
test.describe('DemoEmptyName', () => {
  let page: Page;
  const label = (name: string) => page.locator(`#F1\\.${name}`);

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'EmptyName', '#F1\\.RUN', 10000);
    await page.locator('#F1\\.RUN').click();
  });

  test('eWG inside a Form reads the Form', async () => {
    await expect(label('TYPE')).toHaveText('Inside F1: Form');
  });

  test('eWS inside a Form sets the Form', async () => {
    await expect(label('CAPTION')).toHaveText('F1 is now: Set by empty name');
  });

  test("eNQ inside a Form runs the Form's callback", async () => {
    await expect(label('NQ')).toHaveText('F1 callback 1: F1 KeyPress');
  });

  test('in # the empty name is Root', async () => {
    await expect(label('OUTSIDE')).toHaveText('In #: Root');
  });
});
