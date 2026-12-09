import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

const COPIED = 'Postcard copied.';
const FAILED = "Couldn't copy. Select the text and copy it yourself.";

// userEvent.setup() installs a clipboard stub that the tests can read and spy on.
function setup() {
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

async function add(user: UserEvent, ...names: string[]) {
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
  }
}

const writeButton = () => screen.queryByRole('button', { name: 'Write my postcard' });
const postcard = () => screen.queryByRole('region', { name: 'Greetings from Cyprus!' });
const lines = () => Array.from(postcard()!.querySelectorAll('h3, p'), (line) => line.textContent);
const write = (user: UserEvent) => user.click(writeButton()!);
const copy = (user: UserEvent) => user.click(screen.getByRole('button', { name: 'Copy postcard' }));

describe('Trip postcard', () => {
  it('offers Write my postcard in My Trip only when there is a stop', async () => {
    const { user } = setup();
    expect(writeButton()).not.toBeInTheDocument();

    await add(user, 'Paphos');

    const trip = screen.getByRole('region', { name: 'My Trip' });
    expect(within(trip).getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
    expect(postcard()).not.toBeInTheDocument();
  });

  it('shows the four lines in order, with a focused heading and decorative emojis', async () => {
    const { user } = setup();
    await add(user, 'Nicosia', 'Troodos', 'Paphos');

    await write(user);

    expect(lines()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
    expect(screen.getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toHaveFocus();
    expect(within(postcard()!).getByText('🏙️⛰️🏛️')).toHaveAttribute('aria-hidden', 'true');
  });

  it('follows the trip as stops are added, reordered and removed', async () => {
    const { user } = setup();
    await add(user, 'Nicosia');
    await write(user);
    expect(lines()[3]).toBe('1 stop, 0 regrets.');

    await add(user, 'Paphos');
    expect(lines().slice(1)).toEqual(['Nicosia → Paphos', '🏙️🏛️', '2 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(lines().slice(1, 3)).toEqual(['Paphos → Nicosia', '🏛️🏙️']);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(lines().slice(1)).toEqual(['Paphos', '🏛️', '1 stop, 0 regrets.']);
  });

  it('closes when the last stop is removed and stays closed', async () => {
    const { user } = setup();
    await add(user, 'Paphos');
    await write(user);

    await user.click(screen.getByRole('button', { name: 'Remove Paphos from My Trip' }));
    expect(postcard()).not.toBeInTheDocument();

    await add(user, 'Larnaca');
    expect(postcard()).not.toBeInTheDocument();
  });

  it('closes when the trip is reset and stays closed', async () => {
    const { user } = setup();
    await add(user, 'Paphos', 'Larnaca');
    await write(user);

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(postcard()).not.toBeInTheDocument();

    await add(user, 'Larnaca');
    expect(postcard()).not.toBeInTheDocument();
  });

  it('copies the postcard text and announces it, again on a second press', async () => {
    const { user } = setup();
    await add(user, 'Nicosia', 'Troodos', 'Paphos');
    await write(user);

    await copy(user);
    await expect(navigator.clipboard.readText()).resolves.toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
    expect(screen.getByRole('status')).toHaveTextContent(COPIED);
    const first = within(screen.getByRole('status')).getByText(COPIED);

    await copy(user);
    // A fresh node inside the live region is what makes screen readers repeat the message.
    expect(within(screen.getByRole('status')).getByText(COPIED)).not.toBe(first);
  });

  it('says so when the clipboard refuses', async () => {
    const { user } = setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    await add(user, 'Paphos');
    await write(user);

    await copy(user);

    expect(screen.getByRole('status')).toHaveTextContent(FAILED);
  });

  it('says so when there is no clipboard API', async () => {
    const { user } = setup();
    await add(user, 'Paphos');
    await write(user);
    vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue(undefined as unknown as Clipboard);

    await copy(user);

    expect(screen.getByRole('status')).toHaveTextContent(FAILED);
  });

  it('does not store the postcard', async () => {
    const { user } = setup();
    await add(user, 'Paphos');
    await write(user);

    expect(Object.keys(localStorage)).toEqual([TRIP_STORAGE_KEY]);
  });
});
