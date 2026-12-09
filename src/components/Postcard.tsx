import type { Ref } from 'react';
import { postcardText, writePostcard } from '../lib/postcard';
import type { Trip } from '../lib/trip';

interface PostcardProps {
  trip: Trip;
  headingRef: Ref<HTMLHeadingElement>;
  onStatus: (message: string) => void;
}

export default function Postcard({ trip, headingRef, onStatus }: PostcardProps) {
  const postcard = writePostcard(trip);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(postcardText(postcard));
      onStatus('Postcard copied.');
    } catch {
      onStatus("Couldn't copy. Select the text and copy it yourself.");
    }
  };

  return (
    <section className="postcard" aria-labelledby="postcard-heading">
      <h3 id="postcard-heading" className="postcard__heading" ref={headingRef} tabIndex={-1}>
        {postcard.heading}
      </h3>
      <p>{postcard.route}</p>
      {/* Decorative: the stop names are already read out on the line above. */}
      <p aria-hidden="true">{postcard.emojis}</p>
      <p>{postcard.signOff}</p>
      <button type="button" className="button postcard__copy" onClick={() => void handleCopy()}>
        Copy postcard
      </button>
    </section>
  );
}
