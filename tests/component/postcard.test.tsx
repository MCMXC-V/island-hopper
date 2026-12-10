import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';

async function setup(names: string[] = []) {
  const user = userEvent.setup(); // also installs a clipboard stub
  const view = render(<App />);
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Add ${name} to My Trip` }));
  }
  return { user, view };
}

const writeButton = () => screen.queryByRole('button', { name: 'Write my postcard' });
const postcard = () => screen.queryByRole('region', { name: 'Greetings from Cyprus!' });

/** The postcard's visible lines: the heading and each paragraph. */
const lines = () => [...postcard()!.querySelectorAll('h3, p')].map((line) => line.textContent);

async function openPostcard(names: string[]) {
  const context = await setup(names);
  await context.user.click(writeButton()!);
  return context;
}

describe('Trip postcard', () => {
  it('offers the postcard only when the trip has a stop', async () => {
    const { user } = await setup();
    expect(writeButton()).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));

    expect(screen.getByRole('region', { name: 'My Trip' })).toContainElement(writeButton());
    expect(postcard()).not.toBeInTheDocument();
  });

  it('shows the example postcard', async () => {
    await openPostcard(['Nicosia', 'Troodos', 'Paphos']);

    expect(screen.getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeInTheDocument();
    expect(lines()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
    expect(screen.getByText('🏙️⛰️🏛️')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses the singular for one stop', async () => {
    await openPostcard(['Larnaca']);
    expect(lines()).toContain('1 stop, 0 regrets.');
  });

  it('follows additions, removals and reordering', async () => {
    const { user } = await openPostcard(['Nicosia']);

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(lines()).toContain('Nicosia → Paphos');

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(lines()).toContain('Paphos → Nicosia');

    await user.click(screen.getByRole('button', { name: 'Remove Paphos from My Trip' }));
    expect(lines()).toEqual(['Greetings from Cyprus!', 'Nicosia', '🏙️', '1 stop, 0 regrets.']);
  });

  it('closes when the trip becomes empty, by removal or reset', async () => {
    const { user } = await openPostcard(['Nicosia']);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcard()).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add Nicosia to My Trip' }));
    expect(postcard()).not.toBeInTheDocument();

    await user.click(writeButton()!);
    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(postcard()).not.toBeInTheDocument();
    expect(writeButton()).not.toBeInTheDocument();
  });

  it('copies the postcard', async () => {
    const { user } = await openPostcard(['Nicosia', 'Troodos', 'Paphos']);

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(await navigator.clipboard.readText()).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
    expect(screen.getByRole('status')).toHaveTextContent('Postcard copied.');
  });

  it('says so when copying fails', async () => {
    const { user } = await openPostcard(['Nicosia']);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('announces the message again on a second copy', async () => {
    const { user } = await openPostcard(['Nicosia']);
    const copy = screen.getByRole('button', { name: 'Copy postcard' });

    await user.click(copy);
    const first = screen.getByText('Postcard copied.');
    await user.click(copy);

    // A new node inside the live region is what makes screen readers speak the same text again.
    expect(screen.getByText('Postcard copied.')).not.toBe(first);
    expect(screen.getByRole('status')).toContainElement(screen.getByText('Postcard copied.'));
  });
});
