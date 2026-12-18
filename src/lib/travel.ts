import { TRAVEL_MINUTES } from '../data/destinations';
import type { Trip } from './trip';

/** The driving time of the route: the sum of the legs between consecutive stops, in trip order. */
export function totalTravelMinutes(trip: Trip): number {
  return trip.slice(1).reduce((total, id, index) => total + (TRAVEL_MINUTES[trip[index]!]?.[id] ?? 0), 0);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours === 0 ? `${rest} min` : `${hours} h ${rest} min`;
}

/** The text shown in My Trip and announced after an action. */
export function formatTravelTotal(minutes: number): string {
  return `Total travel time: approx. ${formatDuration(minutes)}`;
}
