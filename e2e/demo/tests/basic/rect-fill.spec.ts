import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoRectFill (test-apps/demo/DemoRectFill.aplf). A solid Rect (FStyle 0)
// with no FillCol is filled with its FCol, as in ⎕WC (checked natively: the
// inside of a red one is red); with a FillCol, with that.
//
// Regression: with no FillCol the client set no fill colour, and SVG fills
// black. A real-world ⎕WC application's colour map editor, 1024 solid cells
// each of its own FCol, showed 1024 black cells with coloured outlines.
test.describe('DemoRectFill', () => {
  let page: Page;
  const fill = (id: string) => page.locator(`[id="${id}-r1"] rect`);

  test.beforeAll(async () => {
    const r = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(r.page, 'RectFill', '[id="F1.A-r1"]', 10000);
  });

  test('a solid Rect with no FillCol is filled with its FCol', async () => {
    await expect(fill('F1.A')).toHaveAttribute('fill', 'rgb(255, 0, 0)');
  });

  test('with a FillCol, with that', async () => {
    await expect(fill('F1.B')).toHaveAttribute('fill', 'rgb(0, 0, 255)');
  });
});
