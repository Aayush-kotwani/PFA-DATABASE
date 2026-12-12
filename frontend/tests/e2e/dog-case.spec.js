import { expect, test } from '@playwright/test';
import { installApiMocks, seedAuthSession } from './fixtures/mockApi.js';

test('opens dog profile Cases tab, adds a surgical case, and updates timeline', async ({ page }) => {
  await installApiMocks(page, { initialRole: 'volunteer' });
  await seedAuthSession(page, 'volunteer');

  await page.goto('/dogs/11');
  await expect(page.getByTestId('dog-profile-hero')).toContainText('ZAL-011');

  await page.getByTestId('tab-cases').click();
  await expect(page.getByTestId('dog-cases-tab')).toBeVisible();

  await page.getByTestId('add-case-btn').click();
  await expect(page.getByTestId('case-form-dialog')).toBeVisible();

  await page.locator('#case-pickup-date').fill('2026-12-10');
  await page.locator('#case-surgery-date').fill('2026-12-10');
  await page.locator('#case-procedure').fill('Neutering');
  await page.locator('#case-surgeon').fill('Dr. Mehta');
  await page.getByTestId('case-issue-input').fill('Ear infection');
  await page.getByTestId('case-form-dialog').locator('button[type="submit"]').click();

  await expect(page.getByTestId('case-form-dialog')).toHaveCount(0);
  await expect(page.getByTestId('dog-cases-tab')).toContainText('Neutering');
  await expect(page.getByTestId('dog-cases-tab')).toContainText('Ear infection');
});
