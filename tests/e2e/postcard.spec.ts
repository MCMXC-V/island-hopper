import { expect, test, type Page } from '@playwright/test';

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

async function add(page: Page, ...names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test('write and copy a postcard; a reload closes it but keeps the trip', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await add(page, 'Nicosia', 'Troodos', 'Paphos');
  await page.getByRole('button', { name: 'Write my postcard' }).click();

  const example = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];
  await expect(postcard(page).locator('h3, p')).toHaveText(example);

  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  // Windows puts CRLF line endings on the clipboard.
  expect(copied.split(/\r?\n/)).toEqual(example);

  await page.reload();

  await expect(page.getByRole('region', { name: 'My Trip' }).getByText('3 stops')).toBeVisible();
  await expect(postcard(page)).toHaveCount(0);
});

test('the postcard can be opened and copied with the keyboard only', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Limassol to My Trip' }).focus();
  await page.keyboard.press('Enter');

  // Tab from the stop's last control to the postcard button, as a keyboard user would.
  await page.getByRole('button', { name: 'Remove Limassol from My Trip' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('a six-stop postcard wraps and can be copied', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await add(page, 'Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa');
    await page.getByRole('button', { name: 'Write my postcard' }).click();
    await expect(postcard(page)).toContainText('6 stops, 0 regrets.');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);

    await page.getByRole('button', { name: 'Copy postcard' }).click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});

test('Copy postcard stays reachable with six stops on a desktop screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await add(page, 'Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa');
  await page.getByRole('button', { name: 'Write my postcard' }).click();

  const copy = page.getByRole('button', { name: 'Copy postcard' });
  await copy.scrollIntoViewIfNeeded();
  await expect(copy).toBeInViewport();
});

test('Copy postcard is visible when focused on a mid-width window', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 700 });
  await page.goto('/');
  await add(page, 'Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa');
  await page.getByRole('button', { name: 'Write my postcard' }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');

  const copy = page.getByRole('button', { name: 'Copy postcard' });
  await expect(copy).toBeFocused();
  await expect(copy).toBeInViewport();
});
