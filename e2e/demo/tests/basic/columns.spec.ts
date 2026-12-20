import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoColumns (test-apps/demo/DemoColumns.aplf). Points and Size are columns,
// (ys)(xs), and one value in a column stands for every row, as in ⎕WC.
//
// Regression: the client paired the columns element by element, so a single x
// gave the second and later rows no x (drawn at 0), and a single Size for many
// rectangles threw "Cannot read properties of undefined (reading '0')" and
// blanked the page. A real-world ⎕WC application lost two of three labels to
// x=0, and its colour map editor (1024 rectangles of one Size) blanked the page.
// Points given as a matrix (one row per point) drew one rectangle at the corner.
test.describe('DemoColumns', () => {
  let page: Page;

  test.beforeAll(async () => {
    const r = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(r.page, 'Columns', '[id="F1.T-t1"]', 10000);
  });

  test('every line of a Text with one x is at that x', async () => {
    for (const i of [1, 2, 3]) {
      await expect(page.locator(`[id="F1.T-t${i}"]`)).toHaveCSS('left', '120px');
    }
  });

  test('every rectangle of a Rect with one Size has that Size', async () => {
    for (const i of [1, 2, 3]) {
      const r = page.locator(`[id="F1.R-r${i}"]`);
      await expect(r).toHaveCSS('left', '200px');
      await expect(r).toHaveAttribute('width', '31');
      await expect(r).toHaveAttribute('height', '21');
    }
  });
  test('Points given as a matrix, one row per rectangle, place every rectangle', async () => {
    for (const i of [1, 2, 3]) {
      const r = page.locator(`[id="F1.M-r${i}"]`);
      await expect(r).toHaveCSS('left', '260px');
      await expect(r).toHaveCSS('top', `${[10, 40, 70][i - 1]}px`);
    }
  });
});
