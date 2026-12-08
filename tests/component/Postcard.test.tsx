import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';

function setup() {
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

async function addStops(user: ReturnType<typeof userEvent.setup>, names: string[]) {
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
  }
}

function tripRegion() {
  return screen.getByRole('region', { name: 'My Trip' });
}

function postcard() {
  return screen.queryByRole('region', { name: 'Greetings from Cyprus!' });
}

/** The postcard's lines as they appear on screen, heading first. */
function postcardLines() {
  const card = postcard();
  if (!card) return null;
  return Array.from(card.querySelectorAll('h3, p')).map((element) => element.textContent);
}

describe('Trip postcard', () => {
  it('offers Write my postcard only when the trip has stops', async () => {
    const { user } = setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await addStops(user, ['Paphos']);
    expect(within(tripRegion()).getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('shows the example postcard line by line and moves focus to its heading', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Troodos', 'Paphos']);
    expect(postcard()).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(postcardLines()).toEqual(EXAMPLE.split('\n'));
    const heading = within(tripRegion()).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' });
    expect(heading).toHaveFocus();
  });

  it('signs off with "1 stop" for a one-stop trip', async () => {
    const { user } = setup();
    await addStops(user, ['Larnaca']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Larnaca', '🦩', '1 stop, 0 regrets.']);
  });

  it('hides the emoji line from screen readers as decoration', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(within(postcard()!).getByText('🏙️🏛️')).toHaveAttribute('aria-hidden', 'true');
  });

  it('updates straight away when stops are added, removed or reordered', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Troodos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Troodos', '🏙️⛰️', '2 stops, 0 regrets.']);

    await addStops(user, ['Paphos']);
    expect(postcardLines()).toEqual(EXAMPLE.split('\n'));

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Paphos → Troodos', '🏙️🏛️⛰️', '3 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Paphos → Troodos', '🏛️⛰️', '2 stops, 0 regrets.']);
  });

  it('closes when the last stop is removed, and stays closed when a stop is added again', async () => {
    const { user } = setup();
    await addStops(user, ['Limassol']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcard()).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Limassol from My Trip' }));
    expect(postcard()).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await addStops(user, ['Limassol']);
    expect(postcard()).not.toBeInTheDocument();
  });

  it('closes when the trip is reset', async () => {
    const { user } = setup();
    await addStops(user, ['Limassol', 'Paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));

    expect(postcard()).not.toBeInTheDocument();
  });

  it('copies the postcard text and announces it, again on a second press', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Troodos', 'Paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(await navigator.clipboard.readText()).toBe(EXAMPLE);
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');

    // The live region is cleared first, so the same message is announced again.
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    let statusDuringCopy: string | null = null;
    writeText.mockImplementationOnce(async () => {
      statusDuringCopy = screen.getByRole('status').textContent;
    });
    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(statusDuringCopy).toBe('');
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');
  });

  it('tells the explorer to copy by hand when copying fails', async () => {
    const { user } = setup();
    await addStops(user, ['Paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('Denied'));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('can be opened and copied with the keyboard only', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Troodos', 'Paphos']);

    screen.getByRole('button', { name: 'Write my postcard' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Copy postcard' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(await navigator.clipboard.readText()).toBe(EXAMPLE);
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');
  });

  it('does not save the postcard between visits', async () => {
    const { user } = setup();
    await addStops(user, ['Nicosia', 'Paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(Object.keys(localStorage)).toEqual([TRIP_STORAGE_KEY]);
    expect(JSON.parse(localStorage.getItem(TRIP_STORAGE_KEY) ?? 'null')).toEqual(['nicosia', 'paphos']);
  });
});
