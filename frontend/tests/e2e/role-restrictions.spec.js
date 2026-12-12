import { expect, test } from '@playwright/test';
import { installApiMocks, seedAuthSession } from './fixtures/mockApi.js';

const ADMIN_PATHS = ['/admin/users', '/admin/areas', '/admin/audit', '/admin/reports'];

test('blocks volunteer from admin routes and hides admin/delete UI while admin accesses all 4 cleanly', async ({
  page,
}) => {
  const api = await installApiMocks(page, { initialRole: 'volunteer' });
  await seedAuthSession(page, 'volunteer');

  for (const path of ADMIN_PATHS) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/access-denied$/);
    await expect(page.locator('[role="alert"]')).toBeVisible();
  }

  await page.goto('/dogs/11');
  await expect(page.getByTestId('dog-profile-hero')).toBeVisible();
  await expect(page.getByTestId('delete-dog-btn')).toHaveCount(0);

  // Admin can access all 4 admin pages cleanly
  api.setRole('admin');
  await seedAuthSession(page, 'admin');

  await page.goto('/admin/users');
  await expect(page).toHaveURL(/\/admin\/users$/);
  await expect(page.getByText('Clinic Lead').locator('visible=true').first()).toBeVisible();

  await page.goto('/admin/areas');
  await expect(page).toHaveURL(/\/admin\/areas$/);
  await expect(page.getByText('Zone Alpha').locator('visible=true').first()).toBeVisible();

  await page.goto('/admin/audit');
  await expect(page).toHaveURL(/\/admin\/audit$/);
  await expect(page.getByText('Field Staff').locator('visible=true').first()).toBeVisible();

  await page.goto('/admin/reports');
  await expect(page).toHaveURL(/\/admin\/reports$/);
  await expect(page.getByTestId('excel-export-card')).toBeVisible();
  await expect(page.getByTestId('analytics-export-card')).toBeVisible();
});
