import { findDestination } from '../data/destinations';
import { formatStopCount, type Trip } from './trip';

export interface Postcard {
  heading: string;
  route: string;
  emojis: string;
  signOff: string;
}

/** Derives the postcard from the trip. It has no state of its own. */
export function writePostcard(trip: Trip): Postcard {
  const stops = trip.map((id) => findDestination(id)).filter((destination) => destination !== undefined);
  return {
    heading: 'Greetings from Cyprus!',
    route: stops.map((stop) => stop.name).join(' → '),
    emojis: stops.map((stop) => stop.emoji).join(''),
    signOff: `${formatStopCount(stops.length)}, 0 regrets.`,
  };
}

/** The postcard as plain text, one line per part. */
export function postcardText({ heading, route, emojis, signOff }: Postcard): string {
  return [heading, route, emojis, signOff].join('\n');
}
