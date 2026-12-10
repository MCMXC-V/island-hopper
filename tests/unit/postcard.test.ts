import { describe, expect, it } from 'vitest';
import { postcardText, writePostcard } from '../../src/lib/postcard';

describe('writePostcard', () => {
  it('writes the example postcard in trip order', () => {
    expect(postcardText(writePostcard(['nicosia', 'troodos', 'paphos']))).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });

  it('uses the singular for one stop', () => {
    expect(writePostcard(['larnaca']).signOff).toBe('1 stop, 0 regrets.');
  });
});
