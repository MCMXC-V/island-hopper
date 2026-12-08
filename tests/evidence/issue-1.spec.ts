import { expect, test } from './fixtures';

// Runtime evidence for issue #1, the trip postcard. Run with:
//   npm run evidence -- tests/evidence/issue-1.spec.ts

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write and copy a trip postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });
  await caption('Criterion 1: an empty trip has no Write my postcard button');
  await highlight(trip);
  await shot('01-empty-trip-no-button');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  const write = page.getByRole('button', { name: 'Write my postcard' });
  await caption('Criterion 1: with stops, the button appears in My Trip');
  await highlight(write);
  await shot('02-button-appears');

  await write.click();
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });
  await expect(postcard).toBeVisible();
  await caption('Criterion 2: the example postcard, line by line');
  await highlight(postcard);
  await shot('03-postcard-example');

  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 4: Copy postcard puts it on the clipboard and says so');
  await highlight(page.getByRole('status'));
  await shot('04-postcard-copied');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Add Ayia Napa to My Trip' }).click();
  await expect(postcard.getByText('4 stops, 0 regrets.')).toBeVisible();
  await caption('Criterion 3: the postcard follows the trip straight away');
  await highlight(postcard);
  await shot('05-postcard-updates');

  await page.reload();
  await expect(trip.getByText('4 stops')).toBeVisible();
  await caption('Criterion 5: after a reload the postcard is closed and the trip is still there');
  await highlight(trip);
  await shot('06-after-reload');
});
