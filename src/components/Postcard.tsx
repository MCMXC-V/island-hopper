import type { Ref } from 'react';
import { postcardText, type Postcard as PostcardData } from '../lib/postcard';

interface PostcardProps {
  postcard: PostcardData;
  headingRef: Ref<HTMLHeadingElement>;
  onCopy: (text: string) => void;
}

export default function Postcard({ postcard, headingRef, onCopy }: PostcardProps) {
  return (
    <section className="postcard" aria-labelledby="postcard-heading">
      <h3 id="postcard-heading" ref={headingRef} tabIndex={-1} className="postcard__heading">
        {postcard.heading}
      </h3>
      <p className="postcard__route">{postcard.route}</p>
      {/* Decoration: screen readers already hear the stop names on the line above. */}
      <p className="postcard__emojis" aria-hidden="true">
        {postcard.emojis}
      </p>
      <p className="postcard__sign-off">{postcard.signOff}</p>
      <button type="button" className="button postcard__copy" onClick={() => onCopy(postcardText(postcard))}>
        Copy postcard
      </button>
    </section>
  );
}
