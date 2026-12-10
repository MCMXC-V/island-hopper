import { expect, test } from './fixtures';

test('write, update and copy the trip postcard', async ({ page, context, shot, caption, highlight }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const write = page.getByRole('button', { name: 'Write my postcard' });
  const copy = page.getByRole('button', { name: 'Copy postcard' });
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });
  const trip = page.getByRole('region', { name: 'My Trip' });
  const add = (name: string) => page.getByRole('button', { name: `Add ${name} to My Trip` }).click();

  await page.goto('/');
  await caption('Criterion 1: empty trip, no postcard button');
  await shot('empty-trip');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) await add(name);
  await caption('Criterion 2: the example postcard');
  await highlight(write);
  await write.click();
  await highlight(postcard);
  await shot('example-postcard');

  await caption('Criterion 4: copy the postcard');
  await highlight(copy);
  await copy.click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await highlight(trip);
  await shot('copied');

  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await copy.click();
  await expect(page.getByRole('status')).toContainText("Couldn't copy");
  await caption('Criterion 4: copying fails');
  await shot('copy-failed');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Remove Nicosia from My Trip' }).click();
  await caption('Criterion 3: reorder and remove, the postcard follows');
  await highlight(postcard);
  await shot('updated');

  for (const name of ['Nicosia', 'Larnaca', 'Limassol', 'Ayia Napa']) await add(name);
  await caption('Criterion 6: all six stops wrap');
  await highlight(postcard);
  await shot('six-stops');

  await page.reload();
  await expect(trip.getByText('6 stops')).toBeVisible();
  await caption('Criterion 5: after a reload the postcard is closed, the trip remains');
  await highlight(trip);
  await shot('after-reload');
});
