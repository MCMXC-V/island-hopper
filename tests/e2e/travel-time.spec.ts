import { expect, test, type Page } from '@playwright/test';

function total(page: Page, value: string) {
  return page.getByRole('region', { name: 'My Trip' }).getByText(`Total travel time: approx. ${value}`, { exact: true });
}

async function add(page: Page, ...names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test('shows 0 min for an empty trip and for one stop', async ({ page }) => {
  await page.goto('/');
  await expect(total(page, '0 min')).toBeVisible();
  await add(page, 'Nicosia');
  await expect(total(page, '0 min')).toBeVisible();
});

test('totals the route, and recalculates on move and remove', async ({ page }) => {
  await page.goto('/');
  await add(page, 'Nicosia', 'Limassol');
  await expect(total(page, '1 h 0 min')).toBeVisible();
  await add(page, 'Paphos');
  await expect(total(page, '1 h 50 min')).toBeVisible();

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(total(page, '2 h 40 min')).toBeVisible();

  await page.getByRole('button', { name: 'Remove Nicosia from My Trip' }).click();
  await expect(total(page, '50 min')).toBeVisible();
});

test('shows the same total after a reload', async ({ page }) => {
  await page.goto('/');
  await add(page, 'Nicosia', 'Limassol', 'Paphos');
  await expect(total(page, '1 h 50 min')).toBeVisible();
  await page.reload();
  await expect(total(page, '1 h 50 min')).toBeVisible();
});

test('announces a changed total and leaves an unchanged one out', async ({ page }) => {
  await page.goto('/');
  const status = page.getByRole('status');

  await add(page, 'Nicosia');
  await expect(status).toHaveText('Added Nicosia to My Trip.');
  await add(page, 'Limassol');
  await expect(status).toHaveText('Added Limassol to My Trip. Total travel time: approx. 1 h 0 min.');
  await page.getByRole('button', { name: 'Move Limassol up' }).click();
  await expect(status).toHaveText('Moved Limassol to stop 1 of 2.');
  await page.getByRole('button', { name: 'Move Limassol down' }).click();
  await add(page, 'Paphos');

  // Nicosia, Limassol, Paphos: moving Paphos up gives Nicosia, Paphos, Limassol (2 h 30 min).
  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(status).toHaveText('Moved Paphos to stop 2 of 3. Total travel time: approx. 2 h 30 min.');
  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).click();
  await expect(status).toHaveText('Removed Paphos from My Trip. Total travel time: approx. 1 h 0 min.');

  await page.getByRole('button', { name: 'Reset trip' }).click();
  await page.getByRole('button', { name: 'Yes, reset trip' }).click();
  await expect(status).toHaveText('Trip reset. All stops removed. Total travel time: approx. 0 min.');
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('the total fits', async ({ page }) => {
    await page.goto('/');
    await add(page, 'Paphos', 'Ayia Napa');
    await expect(total(page, '2 h 20 min')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
