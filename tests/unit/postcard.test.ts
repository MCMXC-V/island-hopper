import { describe, expect, it } from 'vitest';
import { postcardText, writePostcard } from '../../src/lib/postcard';

describe('postcard', () => {
  it('writes the example from the spec, line by line', () => {
    expect(postcardText(writePostcard(['nicosia', 'troodos', 'paphos']))).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });

  it('uses the singular for one stop', () => {
    const postcard = writePostcard(['larnaca']);
    expect(postcard.route).toBe('Larnaca');
    expect(postcard.signOff).toBe('1 stop, 0 regrets.');
  });
});
