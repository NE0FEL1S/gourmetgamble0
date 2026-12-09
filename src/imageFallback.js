// One safety net for every image on the site.
//
// Many pictures point at files that no longer load: ingredient and recipe
// photos hot-linked from other websites that have since removed them or block
// embedding, and every photo in Firebase Storage, which Firebase switched off
// for projects on the free plan. Rather than patch each <img>, this listens
// for image load errors on the whole document and swaps in a fallback:
//   - profile pictures get the default avatar (pictures drawn by Avatar.js
//     handle their own failure: they fall back to the person's initials)
//   - photos attached to community posts are hidden (the text carries the post)
//   - everything else gets a neutral "Photo unavailable" plate
// `error` does not bubble, so the listener runs in the capture phase.
import defaultAvatar from './default-avatar.svg';
import dishPlaceholder from './dish-placeholder.svg';

const isAvatar = (img) =>
  img.alt === 'Profile' || /profile|avatar/i.test(img.className);

// Some dead links still "load": the server answers 404 but sends a picture
// anyway, so no error event ever fires. Google sends a 1x1 transparent GIF
// (caught by the size check below); Bing sends a grey "no image" camera,
// which looks like a real photo, so its links are listed here by hand.
const DEAD_IMAGES = new Set([
  'https://th.bing.com/th/id/OIP.Z576xxAgZCSdK_13V_bdfQAAAA?rs=1&pid=ImgDetMain',
]);

const useFallback = (img) => {
  // the Avatar component draws initials under its picture and handles this itself
  if (img.dataset.fallback || img.dataset.ownFallback) return;
  img.dataset.fallback = 'true';            // never retry a fallback

  if (img.classList.contains('post-photo')) {
    img.style.display = 'none';
  } else if (isAvatar(img)) {
    img.src = defaultAvatar;
  } else {
    // contain, on the placeholder's own colour: a tall box (the phone slideshow)
    // shows the whole plate instead of a blown-up crop of its label
    img.src = dishPlaceholder;
    img.style.objectFit = 'contain';
    img.style.backgroundColor = '#eef3e7';
  }
};

const isImage = (target) => target instanceof HTMLImageElement;

export default function installImageFallback() {
  document.addEventListener(
    'error',
    (event) => {
      if (isImage(event.target)) useFallback(event.target);
    },
    true
  );

  // a picture of 2px or less is a tracking pixel or an error stand-in, never a photo
  document.addEventListener(
    'load',
    (event) => {
      const img = event.target;
      if (!isImage(img) || img.dataset.fallback) return;
      if (DEAD_IMAGES.has(img.currentSrc || img.src) ||
          (img.naturalWidth <= 2 && img.naturalHeight <= 2)) {
        useFallback(img);
      }
    },
    true
  );
}

export { dishPlaceholder };
