import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, readdirSync } from 'node:fs';

const ROUTES = ['', 'stolon/', 'spora/', 'terms/', '404.html'];
const WIDTHS = [320, 768, 1024, 1440];

async function expectAccessible(page: Page) {
  const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(audit.violations).toEqual([]);
}

test('every page fits the supported widths, has one h1 and passes accessibility checks', async ({ page }) => {
  test.setTimeout(240000);
  mkdirSync('.verification/screenshots', { recursive: true });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ROUTES) {
      await page.goto(route || './');
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} @${width}`).toBe(true);
      await expectAccessible(page);
      const name = route.replace(/\/$|\.html$/, '') || 'about';
      await page.screenshot({ path: `.verification/screenshots/${name}-${width}.png`, fullPage: true });
    }
  }
  expect(errors).toEqual([]);
});

test('product pages offer direct downloads, source, feedback and the three sections', async ({ page }) => {
  for (const [slug, name] of [['stolon', 'Stolon'], ['spora', 'Spora']]) {
    await page.goto(`${slug}/`);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name })).toBeVisible();
    for (const label of ['VST3', 'Standalone']) {
      await expect(main.getByRole('link', { name: `Free Download (${label})` }))
        .toHaveAttribute('href', new RegExp(`^https://github\\.com/zawazawako/${name}/releases/download/v[\\d.]+/${name}-v[\\d.]+-beta-Windows-${label}\\.zip$`));
    }
    await expect(main.getByRole('link', { name: 'Source code (GitHub)' })).toHaveAttribute('href', `https://github.com/zawazawako/${name}`);
    for (const heading of ['Install', 'Parameters', '注意']) {
      await expect(main.getByRole('heading', { level: 2, name: heading, exact: true })).toBeVisible();
    }
    const image = main.getByRole('img', { name: `${name}の操作画面` });
    await expect(image).toBeVisible();
    expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Feedback (Google Forms)' }))
      .toHaveAttribute('href', new RegExp(`entry\\.\\d+=${name}$`));
  }
});

test('narrow screens order the sections Install, Parameters, then 注意', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('spora/');
  const top = async (name: string) => (await page.getByRole('heading', { level: 2, name, exact: true }).boundingBox())!.y;
  const [install, params, notes] = [await top('Install'), await top('Parameters'), await top('注意')];
  expect(install).toBeLessThan(params);
  expect(params).toBeLessThan(notes);
});

test('About shows the brand and lists every product', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Halican DSP' })).toBeVisible();
  const count = readdirSync('src/content/apps').filter((file) => file.endsWith('.md')).length;
  await expect(page.locator('.product-card')).toHaveCount(count);
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Feedback (Google Forms)' })).toHaveAttribute('href', /docs\.google\.com\/forms\//);
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('navigation works and marks the current page', async ({ page }) => {
    await page.goto('./');
    const nav = page.getByRole('navigation', { name: 'メインナビゲーション' });
    await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    await nav.getByRole('link', { name: 'Spora', exact: true }).click();
    await expect(page).toHaveURL(/\/halican-dsp\/spora\/$/);
    await expect(nav.getByRole('link', { name: 'Spora', exact: true })).toHaveAttribute('aria-current', 'page');
    await page.goBack();
    await page.getByRole('main').getByRole('link', { name: /Stolon/ }).click();
    await expect(page).toHaveURL(/\/halican-dsp\/stolon\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Stolon' })).toBeVisible();
  });

  test('the skip link moves focus to the main content', async ({ page }) => {
    await page.goto('stolon/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: '本文へ移動' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  });
});

test('a product added from the template appears on its own page and in About', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('http://127.0.0.1:4174/halican-dsp/');
  await page.getByRole('main').getByRole('link', { name: /Verification product/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Verification product' })).toBeVisible();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expectAccessible(page);
  }
});

test('404 page links back to the top within the base path', async ({ page }) => {
  await page.goto('404.html');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await page.getByRole('link', { name: 'トップへ戻る' }).click();
  await expect(page).toHaveURL(/\/halican-dsp\/$/);
});
