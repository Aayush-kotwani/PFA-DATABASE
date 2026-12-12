import { expect, test } from '@playwright/test';
import { installApiMocks, seedAuthSession, TINY_PNG_BUFFER } from './fixtures/mockApi.js';

test('volunteer creates dog with guardian_phone, sees dog_code, and never sees guardian_phone while admin does', async ({
  page,
}) => {
  const api = await installApiMocks(page, { initialRole: 'volunteer' });
  await seedAuthSession(page, 'volunteer');

  await page.goto('/dogs/new');

  // Step 1: upload mandatory dog photo
  await page.getByTestId('photo-gallery-input').setInputFiles({
    name: 'dog.png',
    mimeType: 'image/png',
    buffer: TINY_PNG_BUFFER,
  });
  await expect(page.getByTestId('photo-preview-box')).toBeVisible();
  await page.getByTestId('wizard-next-btn').click();

  // Step 2: Area & Landmark
  await page.getByTestId('step2-area-select').selectOption('1');
  await page.locator('#dog-landmark').fill('Near Old Market Gate');
  await page.getByTestId('wizard-next-btn').click();

  // Step 3: Physical Details (explicit Sex)
  await page.getByTestId('sex-btn-female').click();
  await page.getByTestId('wizard-next-btn').click();

  // Step 4: Guardian Phone entered by volunteer (fixed +91 prefix, 10 digits only)
  await expect(page.getByTestId('phone-prefix-91')).toHaveText('+91');
  await page.getByTestId('step4-phone-input').fill('9000012345');
  await page.getByTestId('wizard-next-btn').click();

  // Step 5: Save
  await page.getByTestId('wizard-save-btn').click();
  await expect(page.getByTestId('saved-dog-code')).toContainText('ZAL-013');

  // Volunteer checks /dogs and /dogs/13 — guardian_phone must NEVER be visible
  await page.goto('/dogs');
  await expect(page.getByText('ZAL-013').locator('visible=true').first()).toBeVisible();
  await expect(page.getByText('9000012345')).toHaveCount(0);

  await page.goto('/dogs/13');
  await expect(page.getByTestId('dog-profile-hero')).toContainText('ZAL-013');
  await expect(page.getByText('9000012345')).toHaveCount(0);

  // Switch to Admin session: guardian_phone IS visible on /dogs and /dogs/11
  api.setRole('admin');
  await seedAuthSession(page, 'admin');

  await page.goto('/dogs');
  await expect(page.getByText('+91-99000-11111').locator('visible=true').first()).toBeVisible();

  await page.goto('/dogs/11');
  await expect(page.getByText('+91-99000-11111')).toBeVisible();
});
