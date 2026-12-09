import { expect, test } from './fixtures';

// Walkthrough for issue #1, Trip postcard. Run: npm run evidence -- tests/evidence/issue-1.spec.ts
test('trip postcard', async ({ page, context, shot, caption, highlight }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const write = page.getByRole('button', { name: 'Write my postcard' });
  const copy = page.getByRole('button', { name: 'Copy postcard' });
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });
  const status = page.getByRole('status');
  const add = (name: string) => page.getByRole('button', { name: `Add ${name} to My Trip` }).click();

  await caption('AC1: empty trip, no Write my postcard button');
  await highlight(page.getByRole('region', { name: 'My Trip' }));
  await shot('01-empty-trip');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) await add(name);
  await caption('AC1: with stops, the button appears');
  await highlight(write);
  await shot('02-button');

  await write.click();
  await expect(postcard).toBeVisible();
  await caption('AC2: the postcard, line by line');
  await highlight(postcard);
  await shot('03-postcard');

  await copy.click();
  await expect(status).toHaveText('Postcard copied.');
  await caption('AC4: copied, announced in the status message');
  await highlight(status);
  await shot('04-copied');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Remove Nicosia from My Trip' }).click();
  await caption('AC3: reordered and removed, the postcard updates');
  await highlight(postcard);
  await shot('05-updated');

  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).click();
  await caption('AC2: one stop');
  await highlight(postcard);
  await shot('06-one-stop');

  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await copy.click();
  await expect(status).toContainText("Couldn't copy.");
  await caption('AC4: copying fails (clipboard forced to refuse)');
  await highlight(status);
  await shot('07-copy-failed');

  await page.getByRole('button', { name: 'Remove Troodos from My Trip' }).click();
  await expect(postcard).toHaveCount(0);
  await caption('AC3: trip empty, postcard closed');
  await shot('08-closed-when-empty');

  for (const name of ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']) await add(name);
  await write.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(copy).toBeFocused();
  await caption('AC6: opened by keyboard, Copy has visible focus; all six stops wrap');
  await highlight(postcard);
  await shot('09-six-stops-keyboard');

  await page.reload();
  await expect(write).toBeVisible();
  await caption('AC5: after reload the postcard is closed, the trip is still there');
  await highlight(page.getByRole('region', { name: 'My Trip' }));
  await shot('10-after-reload');
});
