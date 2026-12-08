import { expect, test, type Page } from '@playwright/test';

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';
const ALL_SIX = ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa'];

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

/** Reads the clipboard. Windows stores line breaks as \r\n, so they are normalised to \n. */
async function clipboardText(page: Page) {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return text.replace(/\r\n/g, '\n');
}

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

test('write, update and copy a trip postcard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);

  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();

  await expect(postcard(page).getByRole('heading', { level: 3 })).toHaveText('Greetings from Cyprus!');
  await expect(postcard(page).locator('p')).toHaveText(['Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.']);

  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(EXAMPLE);

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await expect(postcard(page).locator('p').first()).toHaveText('Nicosia → Paphos → Troodos');

  for (const name of ['Nicosia', 'Paphos', 'Troodos']) {
    await page.getByRole('button', { name: `Remove ${name} from My Trip` }).click();
  }
  await expect(postcard(page)).toHaveCount(0);
});

test('reloading closes the postcard and keeps the trip', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Larnaca', 'Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(postcard(page)).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'My Trip' }).getByText('2 stops')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
});

test('the postcard can be opened and copied with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);

  await page.getByRole('button', { name: 'Write my postcard' }).focus();
  await page.keyboard.press('Enter');
  await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(EXAMPLE);
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('a six-stop postcard fits without horizontal scrolling and can be copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, ALL_SIX);

    const write = page.getByRole('button', { name: 'Write my postcard' });
    await write.scrollIntoViewIfNeeded();
    await write.click();
    await expect(postcard(page)).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);

    const copy = page.getByRole('button', { name: 'Copy postcard' });
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeInViewport();
    await copy.click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});
