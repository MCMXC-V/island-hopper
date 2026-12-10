import { expect, test } from './fixtures';

// Walkthrough for issue #2, the trip postcard.

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write, update and copy the trip postcard', async ({ page, shot, caption, highlight }) => {
  const write = page.getByRole('button', { name: 'Write my postcard' });
  const copy = page.getByRole('button', { name: 'Copy postcard' });
  const postcard = page.getByRole('article', { name: 'Greetings from Cyprus!' });
  const add = (name: string) => page.getByRole('button', { name: `Add ${name} to My Trip` });

  await page.goto('/');
  await expect(write).toHaveCount(0);
  await caption('Criterion 1: empty trip, no postcard button');
  await shot('empty-trip');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await add(name).click();
  }
  await caption('Criterion 2: the example postcard');
  await highlight(write);
  await write.click();
  await highlight(postcard);
  await shot('example-postcard');

  await caption('Criterion 4: copy the postcard');
  await highlight(copy);
  await copy.click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await highlight(page.getByRole('status'));
  await shot('copied');

  await caption('Criterion 4: copying fails');
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await copy.click();
  await expect(page.getByRole('status')).toHaveText("Couldn't copy. Select the text and copy it yourself.");
  await highlight(page.getByRole('status'));
  await shot('copy-failed');

  await caption('Criterion 3: reorder and remove, the postcard follows');
  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Remove Troodos from My Trip' }).click();
  await highlight(postcard);
  await shot('updated');

  await caption('Edge case: all six stops');
  for (const name of ['Troodos', 'Larnaca', 'Limassol', 'Ayia Napa']) {
    await add(name).click();
  }
  await highlight(postcard);
  await shot('six-stops');

  await page.reload();
  await expect(write).toBeVisible();
  await expect(postcard).toHaveCount(0);
  await caption('Criterion 5: after a reload the trip stays, the postcard is closed');
  await highlight(write);
  await shot('after-reload');
});
