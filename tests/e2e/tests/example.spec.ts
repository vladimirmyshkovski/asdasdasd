import { test, expect } from '@playwright/test';
const TEST_USER_EMAIL = process.env.TEST_USER_EMAIL || 'vladimirmyshkovski@gmail.com';
const TEST_USER_PASSWORD = process.env.TEST_USER_EMAIL || 'iddqd3133122';

test("Sign in page has title 'Sign in to Telegram Web Client'", async ({ page }) => {
  await page.goto('http://localhost:3000/auth/signin');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Sign in to Telegram Web Client/);
});

test("Sign up page has title 'Sign up to Telegram Web Client'", async ({ page }) => {
  await page.goto('http://localhost:3000/auth/signup');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Sign up to Telegram Web Client/);
});

test('Sign in was successfull', async ({ page }) => {
  await page.goto('http://localhost:3000/auth/signin');

  await page.getByLabel('Email').fill(TEST_USER_EMAIL);
  await page.getByLabel('Password').fill(TEST_USER_PASSWORD);
  await page.getByRole('button').click();

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Welcome/);
});

test('Telegram apps page was load successfull', async ({ page }) => {
  await page.goto('http://localhost:3000/auth/signin');

  await page.getByLabel('Email').fill(TEST_USER_EMAIL);
  await page.getByLabel('Password').fill(TEST_USER_PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Welcome/);

  await page.locator('label').first().click();
  await page.getByRole('link', { name: 'Telegram apps' }).click();

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Telegram applications/);
});

test('Telegram channels page was load successfull', async ({ page }) => {
  await page.goto('http://localhost:3000/auth/signin');

  await page.getByLabel('Email').fill(TEST_USER_EMAIL);
  await page.getByLabel('Password').fill(TEST_USER_PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Welcome/);

  await page.locator('label').first().click();
  await page.getByRole('link', { name: 'Telegram channels' }).click();

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Telegram channels/);
});

test('CMS plans page was load successfull', async ({ page }) => {
  await page.goto('http://localhost:3000/auth/signin');

  await page.getByLabel('Email').fill(TEST_USER_EMAIL);
  await page.getByLabel('Password').fill(TEST_USER_PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Welcome/);

  await page.locator('label').first().click();
  await page.getByRole('link', { name: 'CMS Plans' }).click();

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/CMS plans/);
});
