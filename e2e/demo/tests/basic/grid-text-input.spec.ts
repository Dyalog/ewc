import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoGridTextInput (test-apps/demo/DemoGridTextInput.aplf). A Grid of numbers
// with a FormatString, whose Input is a plain Edit - no FieldType.
//
// Regression: leaving a cell compared the Edit's text ("12") with the cell's
// number (12), found them different and committed the text. Values quietly
// turned into text, CellChanged fired for a cell nobody had edited, and the
// server then applied the numeric FormatString to that text: DOMAIN ERROR in
// formatCell, in the server's own thread. A real-world ⎕WC application's
// portfolio grids did this on the first arrow key.
test.describe('DemoGridTextInput', () => {
  let page: Page;
  const out = () => page.locator('#F1\\.OUT');
  const cell = (row: number, col: number) => page.locator(`td.grid-cell[data-row="${row}"][data-col="${col}"]`);
  const report = async () => {
    await page.locator('#F1\\.REPORT').click();
  };

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(result.page, 'GridTextInput', '#F1\\.REPORT', 10000);
  });

  test('moving through the cells changes nothing', async () => {
    await cell(1, 1).click();
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowUp']) {
      await page.keyboard.press(key);
      await page.waitForTimeout(200);
    }
    await report();
    await expect(out()).toHaveText('CellChanged 0 times; Values are all numbers: 12 250 7 1500 31 42');
  });

  test('typing in a cell changes that cell, once, and the server survives it', async () => {
    await cell(1, 1).click();
    const input = cell(1, 1).locator('input');
    await input.click();
    await input.fill('99');
    await cell(2, 2).click(); // leave the cell: that commits it
    await page.waitForTimeout(300);
    await report();
    await expect(out()).toHaveText(/^CellChanged 1 times; Values are .*:\s*99\s+250 7 1500 31 42$/);
  });
});
