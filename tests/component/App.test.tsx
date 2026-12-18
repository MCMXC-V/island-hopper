import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

function setup() {
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

function tripRegion() {
  return screen.getByRole('region', { name: 'My Trip' });
}

/** Destination names in trip order, read from each stop's accessible Remove button. */
function tripStops() {
  return within(tripRegion())
    .queryAllByRole('button', { name: /^Remove .+ from My Trip$/ })
    .map((button) => button.getAttribute('aria-label')?.replace(/^Remove (.+) from My Trip$/, '$1'));
}

describe('Island Hopper', () => {
  it('shows the heading, subtitle and all six destinations', () => {
    setup();
    expect(screen.getByRole('heading', { level: 1, name: /Island Hopper/ })).toBeInTheDocument();
    expect(screen.getByText('Build a little Cyprus adventure.')).toBeInTheDocument();

    const destinations = screen.getByRole('region', { name: 'Destinations' });
    const names = within(destinations)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent);
    expect(names).toEqual(['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']);
    expect(within(destinations).getAllByRole('img')).toHaveLength(6);
  });

  it('starts with an empty trip and zero stops', () => {
    setup();
    expect(within(tripRegion()).getByText('0 stops')).toBeInTheDocument();
    expect(within(tripRegion()).getByText(/Your trip is empty/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset trip' })).not.toBeInTheDocument();
  });

  it('adds destinations, updates the stop count and announces the change', async () => {
    const { user } = setup();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(within(tripRegion()).getByText('1 stop')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Added Paphos to My Trip.');

    await user.click(screen.getByRole('button', { name: 'Add Troodos to My Trip' }));
    expect(within(tripRegion()).getByText('2 stops')).toBeInTheDocument();
    expect(tripStops()).toEqual(['Paphos', 'Troodos']);
  });

  it('does not add the same destination twice', async () => {
    const { user } = setup();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    const added = screen.getByRole('button', { name: 'Paphos is in My Trip' });
    expect(added).toHaveAttribute('aria-disabled', 'true');

    await user.click(added);
    expect(tripStops()).toEqual(['Paphos']);
    expect(within(tripRegion()).getByText('1 stop')).toBeInTheDocument();
  });

  it('removes a destination from the trip', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add Nicosia to My Trip' }));
    await user.click(screen.getByRole('button', { name: 'Add Larnaca to My Trip' }));

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));

    expect(tripStops()).toEqual(['Larnaca']);
    expect(within(tripRegion()).getByText('1 stop')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Removed Nicosia from My Trip.');
    expect(screen.getByRole('button', { name: 'Add Nicosia to My Trip' })).toBeInTheDocument();
  });

  it('reorders stops with Move up and Move down buttons', async () => {
    const { user } = setup();
    for (const name of ['Nicosia', 'Paphos', 'Troodos']) {
      await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
    }

    expect(screen.getByRole('button', { name: 'Move Nicosia up' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move Troodos down' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Move Troodos up' }));
    expect(tripStops()).toEqual(['Nicosia', 'Troodos', 'Paphos']);
    expect(screen.getByRole('status')).toHaveTextContent('Moved Troodos to stop 2 of 3.');

    await user.click(screen.getByRole('button', { name: 'Move Nicosia down' }));
    expect(tripStops()).toEqual(['Troodos', 'Nicosia', 'Paphos']);
  });

  it('keeps focus on the moved stop so it can be moved again by keyboard', async () => {
    const { user } = setup();
    for (const name of ['Nicosia', 'Paphos', 'Troodos']) {
      await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
    }

    screen.getByRole('button', { name: 'Move Troodos up' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Move Troodos up' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(tripStops()).toEqual(['Troodos', 'Nicosia', 'Paphos']);
    // Move up is now disabled, so focus moves to the stop's other move button.
    expect(screen.getByRole('button', { name: 'Move Troodos down' })).toHaveFocus();
  });

  it('asks for confirmation before resetting and restores focus when cancelled', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add Limassol to My Trip' }));
    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Reset your trip?' });
    expect(dialog).toHaveAccessibleDescription('This removes all 2 stops from My Trip.');
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(tripStops()).toEqual(['Limassol', 'Paphos']);
    expect(screen.getByRole('button', { name: 'Reset trip' })).toHaveFocus();
  });

  it('cancels the reset confirmation with Escape', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add Limassol to My Trip' }));
    await user.click(screen.getByRole('button', { name: 'Reset trip' }));

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(tripStops()).toEqual(['Limassol']);
    expect(screen.getByRole('button', { name: 'Reset trip' })).toHaveFocus();
  });

  it('resets the trip after confirmation', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add Limassol to My Trip' }));
    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));

    expect(tripStops()).toEqual([]);
    expect(within(tripRegion()).getByText('0 stops')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Trip reset.');
    expect(screen.getByRole('heading', { level: 2, name: 'My Trip' })).toHaveFocus();
    expect(JSON.parse(localStorage.getItem(TRIP_STORAGE_KEY) ?? 'null')).toEqual([]);
  });

  it('saves the trip and restores it on the next visit', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add Troodos to My Trip' }));
    await user.click(screen.getByRole('button', { name: 'Add Ayia Napa to My Trip' }));

    expect(JSON.parse(localStorage.getItem(TRIP_STORAGE_KEY) ?? 'null')).toEqual(['troodos', 'ayia-napa']);
  });

  it('loads a previously saved trip', () => {
    localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(['ayia-napa', 'nicosia']));
    setup();
    expect(tripStops()).toEqual(['Ayia Napa', 'Nicosia']);
    expect(within(tripRegion()).getByText('2 stops')).toBeInTheDocument();
  });

  it('shows the trip on a map of Cyprus, numbered in trip order', async () => {
    const { user } = setup();
    const map = within(tripRegion()).getByRole('img', { name: /^Map of Cyprus/ });
    expect(map).toHaveAccessibleName('Map of Cyprus showing the six destinations. Your trip has no stops yet.');
    expect(map.querySelectorAll('[data-place]')).toHaveLength(6);

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(map).toHaveAccessibleName('Map of Cyprus showing your trip: Paphos.');

    await user.click(screen.getByRole('button', { name: 'Add Nicosia to My Trip' }));
    await user.click(screen.getByRole('button', { name: 'Move Nicosia up' }));
    expect(map).toHaveAccessibleName('Map of Cyprus showing your route: Nicosia, then Paphos.');
    expect(map.querySelector('[data-place="nicosia"] .trip-map__number')).toHaveTextContent('1');
    expect(map.querySelector('[data-place="paphos"] .trip-map__number')).toHaveTextContent('2');
    expect(map.querySelector('[data-place="troodos"] .trip-map__number')).toBeNull();
    expect(map.querySelector('.trip-map__route')).toBeInTheDocument();
  });
});

describe('Total travel time', () => {
  async function add(user: ReturnType<typeof userEvent.setup>, ...names: string[]) {
    for (const name of names) {
      await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
    }
  }

  const total = (value: string) => within(tripRegion()).getByText(`Total travel time: approx. ${value}`);
  const status = () => screen.getByRole('status').textContent;

  it('appends a changed total to the message and leaves an unchanged one out', async () => {
    const { user } = setup();
    expect(total('0 min')).toBeInTheDocument();

    await add(user, 'Nicosia');
    expect(status()).toBe('Added Nicosia to My Trip.');

    await add(user, 'Limassol');
    expect(status()).toBe('Added Limassol to My Trip. Total travel time: approx. 1 h 0 min.');
    expect(total('1 h 0 min')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Move Limassol up' }));
    expect(status()).toBe('Moved Limassol to stop 1 of 2.');

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(status()).toBe('Trip reset. All stops removed. Total travel time: approx. 0 min.');
    expect(total('0 min')).toBeInTheDocument();
  });

  it('has no total in the reset message when there was no travel', async () => {
    const { user } = setup();
    await add(user, 'Paphos');
    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(status()).toBe('Trip reset. All stops removed.');
  });

  it('counts only the stops that remain from a stored trip with unknown IDs', () => {
    localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(['nicosia', 'atlantis', 'paphos']));
    setup();
    expect(total('1 h 40 min')).toBeInTheDocument();
  });
});
