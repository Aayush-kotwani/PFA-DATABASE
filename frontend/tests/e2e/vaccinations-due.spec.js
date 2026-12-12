import { expect, test } from '@playwright/test';
import { installApiMocks, seedAuthSession } from './fixtures/mockApi.js';

test('opens /vaccinations/due, records a dose, and updates due list', async ({ page }, testInfo) => {
  await installApiMocks(page, { initialRole: 'volunteer' });
  await seedAuthSession(page, 'volunteer');

  await page.goto('/vaccinations/due');
  await expect(page.getByTestId('count-overdue')).toHaveText('1');
  await expect(page.getByText('ZAL-011').locator('visible=true').first()).toBeVisible();

  const recordBtnId = testInfo.project.name.startsWith('mobile')
    ? 'record-dose-card-btn-201'
    : 'record-dose-btn-201';
  await page.getByTestId(recordBtnId).click();
  await expect(page.getByTestId('vaccination-form-dialog')).toBeVisible();

  await page.locator('#vax-name').fill('Anti-Rabies');
  await page.locator('#vax-date-given').fill('2026-12-11');
  await page.locator('#vax-next-due').fill('2027-12-11');
  await page.getByTestId('vaccination-form-dialog').locator('button[type="submit"]').click();

  await expect(page.getByTestId('vaccination-form-dialog')).toHaveCount(0);
  await expect(page.getByTestId('count-overdue')).toHaveText('0');
  await expect(page.getByTestId('due-empty')).toBeVisible();
});
