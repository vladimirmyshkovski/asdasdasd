import { test, expect } from '@playwright/test';

const pages = [
  { path: '/', lang: 'en' },
  { path: '/about', lang: 'en' },
  { path: '/ru/', lang: 'ru' },
  { path: '/ru/about', lang: 'ru' },
];

for (const { path, lang } of pages) {
  test(`${path} renders in ${lang}`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('unknown route returns the 404 page', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');

  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveCount(1);
});

test('language switcher points at the counterpart page', async ({ page }) => {
  // Astro's getRelativeLocaleUrl appends a trailing slash.
  await page.goto('/about');
  await expect(page.locator('a[hreflang="ru"]')).toHaveAttribute(
    'href',
    /^\/ru\/about\/?$/,
  );

  await page.goto('/ru/about');
  await expect(page.locator('a[hreflang="en"]')).toHaveAttribute(
    'href',
    /^\/about\/?$/,
  );
});

test('security headers are set', async ({ request }) => {
  const response = await request.get('/');

  expect(response.status()).toBe(200);
  const headers = response.headers();
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['x-content-type-options']).toBe('nosniff');
});

test('sitemap lists both locales', async ({ request }) => {
  const response = await request.get('/sitemap.xml');

  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain('/about</loc>');
  expect(body).toContain('/ru/about</loc>');
});
