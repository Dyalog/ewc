import { test, expect, Browser, Page } from '@playwright/test';
import { connectAndFindEWCPage } from '../helpers/cdp-helper';
import { navigateToDemo } from '../helpers/navigation';

const CDP_PORT = parseInt(process.env.CDP_PORT || '8080', 10);

// ⎕WC's Font/FontObj may be an inline font specification rather than the
// name of a Font object, e.g. ('Noto Sans' 20 0 0 0 800) = PName Size Fixed
// Italic Underline Weight. Native accepts both. The client once handed the
// array to its ID lookup, which threw "split is not a function" and unmounted
// the whole page, leaving a blank window.

test.describe('DemoFonts - inline font specification', () => {
  let browser: Browser;
  let page: Page;
  const pageErrors: string[] = [];

  test.beforeAll(async () => {
    const result = await connectAndFindEWCPage(CDP_PORT);
    browser = result.browser;
    result.page.on('pageerror', (e) => pageErrors.push(e.message));
    page = await navigateToDemo(result.page, 'Fonts', '#F1\\.SPEC2', 10000);
  });

  test('Font given as a spec styles the label', async () => {
    const style = await page.locator('#F1\\.SPEC1').evaluate((el) => {
      const s = getComputedStyle(el);
      return { family: s.fontFamily, size: s.fontSize, weight: s.fontWeight };
    });
    expect(style.family).toContain('Noto Sans');
    expect(style.size).toBe('20px');
    expect(style.weight).toBe('800');
  });

  test('FontObj given as a spec styles the label', async () => {
    const style = await page.locator('#F1\\.SPEC2').evaluate((el) => {
      const s = getComputedStyle(el);
      return { family: s.fontFamily, size: s.fontSize, italic: s.fontStyle };
    });
    expect(style.family).toContain('Noto Sans');
    expect(style.size).toBe('16px');
    expect(style.italic).toBe('italic');
  });

  test('the page survives: no errors, other labels still rendered', async () => {
    await expect(page.locator('#F1\\.ED')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
