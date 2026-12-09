import { useCallback, useEffect, useState } from 'react';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// A horizontal scroller (a carousel built on native scrolling, so touch swipes
// and trackpads just work). Reports whether it sits at either end and which
// page is showing, and pages it from arrow buttons or code.
export default function useScroller(ref, contentKey) {
  const [state, setState] = useState({ atStart: true, atEnd: true, index: 0 });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const atStart = el.scrollLeft <= 4;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    const index = el.clientWidth ? Math.round(el.scrollLeft / el.clientWidth) : 0;
    setState((prev) => (prev.atStart === atStart && prev.atEnd === atEnd && prev.index === index
      ? prev
      : { atStart, atEnd, index }));
  }, [ref]);

  // runs again whenever the content changes (a search, data arriving), which
  // measures afresh and picks up a track that was swapped out for a message
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    update();
    el.addEventListener('scroll', update, { passive: true });
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(update);
      observer.observe(el);
    }
    return () => {
      el.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [ref, update, contentKey]);

  const behavior = reducedMotion() ? 'auto' : 'smooth';

  // move by most of a screenful, keeping one item of overlap for context
  const page = useCallback((direction) => {
    const el = ref.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.85, behavior });
  }, [ref, behavior]);

  // jump to a whole-width slide (the featured carousel)
  const goTo = useCallback((i) => {
    const el = ref.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior });
  }, [ref, behavior]);

  return { ...state, page, goTo };
}
