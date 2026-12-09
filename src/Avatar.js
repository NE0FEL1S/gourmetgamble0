import React, { useState } from 'react';
import defaultAvatar from './default-avatar.svg';

// A person's picture, or their initials when there is none.
//
// Most users never uploaded a picture, and the ones that did are in Firebase
// Storage, which stopped serving this project when Google ended Storage on the
// free plan. So the initials are always drawn, and the picture is laid over
// them only once it has actually loaded: if the plan is ever upgraded, the
// real pictures come back on their own.

// "Khent Lloyd Cases" -> "KC", "elizabeth" -> "E", "jin.cook@mail.com" -> "JC"
export function initials(name) {
  const words = String(name || '')
    .split('@')[0]
    .split(/[\s._-]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

// the same name always gets the same colour
const TONES = 5;
function tone(name) {
  let sum = 0;
  for (const ch of String(name || '')) sum = (sum * 31 + ch.codePointAt(0)) % 9973;
  return sum % TONES;
}

// Stand-ins saved for people without a picture are not real photos: today's
// default-avatar.svg, the 2024 app's green silhouette (saved inline as a data:
// image on older posts) and a "default profile" image linked from kindpng.
const isRealPicture = (src) => {
  const s = String(src || '');
  return Boolean(s) && !s.startsWith('data:') && !/default[-_ ]?(avatar|profile)/i.test(s);
};

export default function Avatar({ src, name, className = '' }) {
  const [state, setState] = useState({ src, loaded: false, failed: false });
  // a different person (or a new picture) starts over
  if (state.src !== src) setState({ src, loaded: false, failed: false });

  const letters = initials(name);
  const tryPicture = isRealPicture(src) && !state.failed;

  // no name to draw: the plain silhouette
  if (!letters && !tryPicture) {
    return <img src={defaultAvatar} alt="" className={`avatar ${className}`} />;
  }

  return (
    <span className={`avatar avatar-initials tone-${tone(name)} ${className}`} aria-hidden="true">
      <span className="avatar-letters">{letters}</span>
      {tryPicture && (
        <img
          src={src}
          alt=""
          className={`avatar-picture${state.loaded ? ' is-loaded' : ''}`}
          data-own-fallback="true"
          onLoad={(e) => {
            // a 1x1 pixel is an error stand-in, not a picture
            const ok = e.currentTarget.naturalWidth > 2;
            setState((s) => ({ ...s, loaded: ok, failed: !ok }));
          }}
          onError={() => setState((s) => ({ ...s, failed: true }))}
        />
      )}
    </span>
  );
}
