import { describe, expect, it } from 'vitest';
import { buildPostcard, postcardText } from '../../src/lib/postcard';

const nicosia = { name: 'Nicosia', emoji: '🏙️' };
const troodos = { name: 'Troodos', emoji: '⛰️' };
const paphos = { name: 'Paphos', emoji: '🏛️' };

describe('postcard', () => {
  it('writes the example postcard line by line', () => {
    expect(postcardText(buildPostcard([nicosia, troodos, paphos]))).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });

  it('uses the singular sign-off for one stop', () => {
    expect(buildPostcard([paphos]).signOff).toBe('1 stop, 0 regrets.');
  });
});
