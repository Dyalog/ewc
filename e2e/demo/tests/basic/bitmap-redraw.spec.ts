import { test, expect, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// DemoBitmapRedraw (test-apps/demo/DemoBitmapRedraw.aplf). An Image shows the
// BitMap it names as it is now. The demo's button makes the BitMap again under
// the same name, blue instead of red, and sets the Image's Picture to it.
//
// Regression: the client kept every object it was sent in a list and the
// Image took the first BitMap of that name, so a redraw never showed. A
// real-world ⎕WC application that draws each view into a new BitMap 'b' kept
// showing its first picture, while its coordinates moved on.
test.describe('DemoBitmapRedraw', () => {
  let page: Page;
  const pixel = () =>
    page.locator('[id="F1.I-i1"]').evaluate((c: HTMLCanvasElement) =>
      Array.from(c.getContext('2d')!.getImageData(5, 5, 1, 1).data.slice(0, 3)).join(' '));

  test.beforeAll(async () => {
    const r = await connectAndFindEWCPage(CDP_PORT);
    page = await navigateToDemo(r.page, 'BitmapRedraw', '[id="F1.I-i1"]', 10000);
  });

  test('the Image shows the BitMap', async () => {
    await expect.poll(pixel).toBe('255 0 0');
  });

  test('and shows it again when the BitMap is made again', async () => {
    await page.locator('#F1\\.REDRAW').click();
    await expect.poll(pixel).toBe('0 0 255');
  });
});
