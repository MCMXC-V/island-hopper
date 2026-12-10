import { findDestination, type Destination } from '../data/destinations';
import { buildPostcard, postcardText } from '../lib/postcard';
import type { Trip } from '../lib/trip';

interface PostcardProps {
  trip: Trip;
  onAnnounce: (message: string) => void;
}

export default function Postcard({ trip, onAnnounce }: PostcardProps) {
  const stops = trip
    .map(findDestination)
    .filter((destination): destination is Destination => destination !== undefined);
  const postcard = buildPostcard(stops);

  const handleCopy = async () => {
    // Clear first, so copying again changes the live region and is announced again.
    onAnnounce('');
    try {
      await navigator.clipboard.writeText(postcardText(postcard));
      onAnnounce('Postcard copied.');
    } catch {
      onAnnounce("Couldn't copy. Select the text and copy it yourself.");
    }
  };

  return (
    <div className="postcard">
      <article aria-labelledby="postcard-heading">
        <h3 id="postcard-heading" className="postcard__heading">
          {postcard.heading}
        </h3>
        <p>{postcard.route}</p>
        <p aria-hidden="true">{postcard.emojis}</p>
        <p>{postcard.signOff}</p>
      </article>
      <button type="button" className="button postcard__copy" onClick={handleCopy}>
        Copy postcard
      </button>
    </div>
  );
}
