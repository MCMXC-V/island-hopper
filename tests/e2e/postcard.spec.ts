import { expect, test, type Page } from '@playwright/test';

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';

const postcard = (page: Page) => page.getByRole('region', { name: 'Greetings from Cyprus!' });

async function openExample(page: Page) {
  await page.goto('/');
  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await page.getByRole('button', { name: 'Write my postcard' }).click();
}

test('writes the example postcard line by line and copies it to the real clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openExample(page);
  await expect(postcard(page).locator('h3, p')).toHaveText(EXAMPLE.split('\n'), { useInnerText: true });

  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.getByRole('button', { name: 'Copy postcard' }).click();

  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.replaceAll('\r\n', '\n')).toBe(EXAMPLE);
  expect(requests).toEqual([]);
});

test('reports a failed copy', async ({ page }) => {
  await openExample(page);
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });

  await page.getByRole('button', { name: 'Copy postcard' }).click();

  await expect(page.getByRole('status')).toHaveText("Couldn't copy. Select the text and copy it yourself.");
});

test('is closed after a reload and the trip is still there', async ({ page }) => {
  await openExample(page);
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(page.getByRole('region', { name: 'My Trip' }).getByRole('listitem')).toHaveCount(3);
  await expect(postcard(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
});

test('opens and copies with the keyboard only', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Add Larnaca to My Trip' }).focus();
  await page.keyboard.press('Enter');

  const write = page.getByRole('button', { name: 'Write my postcard' });
  await write.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('fits all six stops and can be copied', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    for (const name of ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']) {
      await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
    }
    await page.getByRole('button', { name: 'Write my postcard' }).click();

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await postcard(page).evaluate((card) => card.scrollWidth <= card.clientWidth)).toBe(true);
    await page.getByRole('button', { name: 'Copy postcard' }).click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});
