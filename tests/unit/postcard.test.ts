import { describe, expect, it } from 'vitest';
import { postcardText, writePostcard } from '../../src/lib/postcard';

const NICOSIA = { name: 'Nicosia', emoji: '🏙️' };
const TROODOS = { name: 'Troodos', emoji: '⛰️' };
const PAPHOS = { name: 'Paphos', emoji: '🏛️' };

describe('writePostcard', () => {
  it('writes the example postcard for Nicosia, Troodos and Paphos', () => {
    expect(writePostcard([NICOSIA, TROODOS, PAPHOS])).toEqual({
      heading: 'Greetings from Cyprus!',
      route: 'Nicosia → Troodos → Paphos',
      emojis: '🏙️⛰️🏛️',
      signOff: '3 stops, 0 regrets.',
    });
  });

  it('keeps the trip order', () => {
    const postcard = writePostcard([PAPHOS, NICOSIA]);
    expect(postcard.route).toBe('Paphos → Nicosia');
    expect(postcard.emojis).toBe('🏛️🏙️');
  });

  it('uses the singular sign-off for one stop', () => {
    const postcard = writePostcard([TROODOS]);
    expect(postcard.route).toBe('Troodos');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });
});

describe('postcardText', () => {
  it('puts each part on its own line, exactly as in the example', () => {
    expect(postcardText(writePostcard([NICOSIA, TROODOS, PAPHOS]))).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });
});
