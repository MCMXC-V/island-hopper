import { formatStopCount } from './trip';

/** What the postcard needs to know about each stop, in trip order. */
export interface PostcardStop {
  name: string;
  emoji: string;
}

export interface Postcard {
  heading: string;
  route: string;
  emojis: string;
  signOff: string;
}

export const POSTCARD_HEADING = 'Greetings from Cyprus!';

/** Writes the postcard for a trip. It is derived from the stops and has no state of its own. */
export function writePostcard(stops: readonly PostcardStop[]): Postcard {
  return {
    heading: POSTCARD_HEADING,
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part, ready for the clipboard. */
export function postcardText(postcard: Postcard): string {
  return [postcard.heading, postcard.route, postcard.emojis, postcard.signOff].join('\n');
}
