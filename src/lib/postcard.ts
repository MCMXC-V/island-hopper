import { formatStopCount } from './trip';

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

/** Derives the postcard from the stops, given in trip order. */
export function buildPostcard(stops: readonly PostcardStop[]): Postcard {
  return {
    heading: 'Greetings from Cyprus!',
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The plain text that goes to the clipboard, one postcard line per line. */
export function postcardText({ heading, route, emojis, signOff }: Postcard): string {
  return [heading, route, emojis, signOff].join('\n');
}
