import { useEffect, useState } from 'react';
import DestinationList from './components/DestinationList';
import Header from './components/Header';
import TripPanel from './components/TripPanel';
import { DESTINATIONS, findDestination } from './data/destinations';
import { loadTrip, saveTrip } from './lib/storage';
import { formatTravelTotal, totalTravelMinutes } from './lib/travel';
import { addStop, moveStop, removeStop, type Direction, type Trip } from './lib/trip';

const KNOWN_IDS = DESTINATIONS.map((destination) => destination.id);

function nameOf(id: string): string {
  return findDestination(id)?.name ?? id;
}

export default function App() {
  const [trip, setTrip] = useState<Trip>(() => loadTrip(KNOWN_IDS));
  const [status, setStatus] = useState('');

  useEffect(() => {
    saveTrip(trip);
  }, [trip]);

  // The new total follows the action's message only when the action changed it.
  const announce = (message: string, next: Trip) => {
    const total = totalTravelMinutes(next);
    setStatus(total === totalTravelMinutes(trip) ? message : `${message} ${formatTravelTotal(total)}.`);
  };

  const handleAdd = (id: string) => {
    if (trip.includes(id)) return;
    const next = addStop(trip, id);
    setTrip(next);
    announce(`Added ${nameOf(id)} to My Trip.`, next);
  };

  const handleRemove = (id: string) => {
    const next = removeStop(trip, id);
    setTrip(next);
    announce(`Removed ${nameOf(id)} from My Trip.`, next);
  };

  const handleMove = (id: string, direction: Direction) => {
    const next = moveStop(trip, id, direction);
    if (next === trip) return;
    setTrip(next);
    announce(`Moved ${nameOf(id)} to stop ${next.indexOf(id) + 1} of ${next.length}.`, next);
  };

  const handleReset = () => {
    setTrip([]);
    announce('Trip reset. All stops removed.', []);
  };

  return (
    <>
      <a className="skip-link" href="#trip-heading">
        Skip to My Trip
      </a>
      <Header />
      <main className="layout">
        <DestinationList destinations={DESTINATIONS} trip={trip} onAdd={handleAdd} />
        <TripPanel trip={trip} status={status} onRemove={handleRemove} onMove={handleMove} onReset={handleReset} />
      </main>
      <footer className="site-footer">
        <p>Island Hopper is a practice app. Your trip is saved only in this browser.</p>
      </footer>
    </>
  );
}
