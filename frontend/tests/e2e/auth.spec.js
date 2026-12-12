import { expect, test } from '@playwright/test';
import { installApiMocks } from './fixtures/mockApi.js';

test('shows 401 alert on invalid credentials, redirects to ?redirect=/dogs on login, and clears storage on logout', async ({
  page,
}, testInfo) => {
  await installApiMocks(page, { initialRole: 'volunteer' });

  await page.goto('/login?redirect=/dogs');

  await page.locator('#login-email').fill('vol@example.org');
  await page.locator('#login-password').fill('wrong-pass');
  await page.locator('button[type="submit"]').click();

  await expect(page.locator('[role="alert"]')).toContainText('Invalid email or password');

  await page.locator('#login-password').fill('valid-pass-123');
  await page.locator('button[type="submit"]').click();

  await expect(page).toHaveURL(/\/dogs$/);

  await page.evaluate(() => {
    localStorage.setItem('pfa_draft_add_dog', JSON.stringify({ step: 2 }));
  });

  if (testInfo.project.name.startsWith('mobile')) {
    await page.getByTestId('mobile-more-btn').click();
    await page.getByTestId('mobile-sign-out-btn').click();
  } else {
    await page.getByTestId('user-menu-trigger').click();
    await page.getByTestId('desktop-sign-out-btn').click();
  }

  await expect(page).toHaveURL(/\/login$/);
  const remaining = await page.evaluate(() => ({
    token: localStorage.getItem('pfa_access_token'),
    user: localStorage.getItem('pfa_user'),
    draft: localStorage.getItem('pfa_draft_add_dog'),
  }));
  expect(remaining).toEqual({ token: null, user: null, draft: null });
});
