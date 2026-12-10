import { expect, test, type Page } from '@playwright/test';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

// Windows may hand back CRLF line endings from the system clipboard.
async function clipboardText(page: Page) {
  return (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
}

test('can be opened and copied with the keyboard only, without network requests', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).focus();
    await page.keyboard.press('Enter');
  }
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));

  await page.getByRole('button', { name: 'Write my postcard' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('article', { name: 'Greetings from Cyprus!' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboardText(page)).toBe(EXAMPLE);
  expect(requests).toEqual([]);
});

test('is closed after a reload and the trip is still there', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(page.getByRole('article', { name: 'Greetings from Cyprus!' })).toBeVisible();

  await page.reload();

  await expect(page.getByRole('region', { name: 'My Trip' }).getByRole('listitem')).toHaveCount(2);
  await expect(page.getByRole('article', { name: 'Greetings from Cyprus!' })).toHaveCount(0);
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('fits all six stops and can be copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']);
    await page.getByRole('button', { name: 'Write my postcard' }).click();
    await page.getByRole('button', { name: 'Copy postcard' }).click();

    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
    expect(await clipboardText(page)).toContain('6 stops, 0 regrets.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const overflow = await page
      .getByRole('article')
      .evaluate((card) => Array.from(card.children).some((line) => line.scrollWidth > line.clientWidth));
    expect(overflow).toBe(false);
  });
});
