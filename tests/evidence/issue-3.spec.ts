import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';

function total(page: Page, value: string) {
  return page.getByRole('region', { name: 'My Trip' }).getByText(`Total travel time: approx. ${value}`, { exact: true });
}

test('total travel time of the route', async ({ page, shot, caption, highlight }) => {
  const add = async (name: string) => page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  const press = async (name: string) => page.getByRole('button', { name }).click();
  const status = page.getByRole('status');
  // Shows the element being proved under its caption, then saves it.
  const prove = async (name: string, text: string, value: string) => {
    await expect(total(page, value)).toBeVisible();
    await caption(text);
    await highlight(total(page, value));
    await shot(name);
  };

  await page.goto('/');
  await prove('ac1-empty-trip', 'AC-1: empty trip, approx. 0 min', '0 min');
  await add('Nicosia');
  await prove('ac2-one-stop', 'AC-2: one stop, approx. 0 min', '0 min');
  await add('Limassol');
  await prove('ac3-two-stops', 'AC-3: Nicosia, Limassol: 1 h 0 min', '1 h 0 min');
  await add('Paphos');
  await prove('ac4-three-stops', 'AC-4: Nicosia, Limassol, Paphos: 1 h 50 min', '1 h 50 min');
  await page.reload();
  await prove('ac7-reloaded', 'AC-7: after a page reload, still 1 h 50 min', '1 h 50 min');

  await press('Move Paphos up');
  await press('Move Paphos up');
  await prove('ac5-moved', 'AC-5: Paphos moved to the top: 2 h 40 min', '2 h 40 min');

  await press('Remove Nicosia from My Trip');
  await prove('ac6-removed', 'AC-6: Nicosia removed: 50 min', '50 min');

  await expect(status).toHaveText('Removed Nicosia from My Trip. Total travel time: approx. 50 min.');
  await caption('AC-8: changed total is in the status message');
  await highlight(status);
  await shot('ac8-changed');

  await press('Move Limassol up');
  await expect(status).toHaveText('Moved Limassol to stop 1 of 2.');
  await caption('AC-8: swapping two stops keeps the total, so the message has none');
  await highlight(status);
  await shot('ac8-unchanged');
});
