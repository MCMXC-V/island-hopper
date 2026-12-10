import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App';

afterEach(() => {
  vi.restoreAllMocks();
});

async function setup(...names: string[]) {
  const user = userEvent.setup();
  render(<App />);
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
  }
  return { user };
}

const writeButton = () => screen.queryByRole('button', { name: 'Write my postcard' });
const postcard = () => screen.queryByRole('article', { name: 'Greetings from Cyprus!' });
const lines = () => Array.from(postcard()?.children ?? [], (line) => line.textContent);

async function openPostcard(...names: string[]) {
  const { user } = await setup(...names);
  await user.click(writeButton()!);
  return { user };
}

describe('trip postcard', () => {
  it('offers the postcard only when the trip has a stop', async () => {
    const { user } = await setup();
    expect(writeButton()).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(screen.getByRole('region', { name: 'My Trip' })).toContainElement(writeButton());
    expect(postcard()).not.toBeInTheDocument();
  });

  it('writes the example postcard line by line', async () => {
    await openPostcard('Nicosia', 'Troodos', 'Paphos');

    expect(screen.getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toBeInTheDocument();
    expect(lines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.']);
  });

  it('hides the emoji line from screen readers', async () => {
    await openPostcard('Nicosia');
    expect(postcard()?.children[2]).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses the singular sign-off for one stop', async () => {
    await openPostcard('Paphos');
    expect(lines()[3]).toBe('1 stop, 0 regrets.');
  });

  it('updates on add, remove and reorder', async () => {
    const { user } = await openPostcard('Nicosia');

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(lines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Paphos', '🏙️🏛️', '2 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(lines()[1]).toBe('Paphos → Nicosia');
    expect(lines()[2]).toBe('🏛️🏙️');

    await user.click(screen.getByRole('button', { name: 'Remove Paphos from My Trip' }));
    expect(lines()).toEqual(['Greetings from Cyprus!', 'Nicosia', '🏙️', '1 stop, 0 regrets.']);
  });

  it('closes when the last stop is removed', async () => {
    const { user } = await openPostcard('Nicosia');

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcard()).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(postcard()).not.toBeInTheDocument();
  });

  it('closes when the trip is reset', async () => {
    const { user } = await openPostcard('Nicosia', 'Paphos');

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(postcard()).not.toBeInTheDocument();
    expect(writeButton()).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(postcard()).not.toBeInTheDocument();
  });

  it('copies the text and announces it', async () => {
    const { user } = await openPostcard('Nicosia', 'Troodos', 'Paphos');

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');
    await expect(navigator.clipboard.readText()).resolves.toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });

  it('says when copying fails', async () => {
    const { user } = await openPostcard('Nicosia');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('announces again on a second press', async () => {
    const { user } = await openPostcard('Nicosia');
    const copy = screen.getByRole('button', { name: 'Copy postcard' });
    await user.click(copy);

    // Hold the second write open to see that the old message is cleared before the new one.
    let finish = () => {};
    vi.spyOn(navigator.clipboard, 'writeText').mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    await user.click(copy);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    finish();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.'));
  });
});
