import { describe, expect, it } from 'vitest';
import { DESTINATIONS } from '../../src/data/destinations';
import { formatDuration, totalTravelMinutes } from '../../src/lib/travel';

/** The table from issue #3: one entry per pair, the same in both directions. */
const PAIRS: readonly [string, string, number][] = [
  ['nicosia', 'larnaca', 40],
  ['nicosia', 'limassol', 60],
  ['nicosia', 'paphos', 100],
  ['nicosia', 'troodos', 70],
  ['nicosia', 'ayia-napa', 65],
  ['larnaca', 'limassol', 45],
  ['larnaca', 'paphos', 100],
  ['larnaca', 'troodos', 75],
  ['larnaca', 'ayia-napa', 40],
  ['limassol', 'paphos', 50],
  ['limassol', 'troodos', 60],
  ['limassol', 'ayia-napa', 90],
  ['paphos', 'troodos', 80],
  ['paphos', 'ayia-napa', 140],
  ['troodos', 'ayia-napa', 110],
];

describe('totalTravelMinutes', () => {
  it('covers every pair of the destinations', () => {
    expect(PAIRS).toHaveLength((DESTINATIONS.length * (DESTINATIONS.length - 1)) / 2);
  });

  it.each(PAIRS)('takes %s to %s as %i minutes in both directions', (from, to, minutes) => {
    expect(totalTravelMinutes([from, to])).toBe(minutes);
    expect(totalTravelMinutes([to, from])).toBe(minutes);
  });

  it('is zero with no stops or one stop', () => {
    expect(totalTravelMinutes([])).toBe(0);
    expect(totalTravelMinutes(['paphos'])).toBe(0);
  });

  it('adds up the legs between consecutive stops in trip order', () => {
    expect(totalTravelMinutes(['nicosia', 'limassol', 'paphos'])).toBe(110);
    expect(totalTravelMinutes(['paphos', 'nicosia', 'limassol'])).toBe(160);
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '0 min'],
    [50, '50 min'],
    [59, '59 min'],
    [60, '1 h 0 min'],
    [110, '1 h 50 min'],
    [120, '2 h 0 min'],
    [160, '2 h 40 min'],
  ])('formats %i minutes as "%s"', (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
  });
});
