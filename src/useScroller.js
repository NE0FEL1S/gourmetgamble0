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

  // turn to the next set of items, always landing with one flush to the edge
  const page = useCallback((direction) => {
    const el = ref.current;
    if (!el || el.children.length < 2) return;
    const step = el.children[1].offsetLeft - el.children[0].offsetLeft;
    if (step <= 0) return;
    const visible = Math.max(1, Math.floor(el.clientWidth / step));
    const first = Math.round(el.scrollLeft / step);
    // aim at the item itself: multiplying the rounded step would drift
    const target = Math.min(Math.max(first + direction * visible, 0), el.children.length - 1);
    el.scrollTo({ left: el.children[target].offsetLeft - el.children[0].offsetLeft, behavior });
  }, [ref, behavior]);

  // jump to a whole-width slide (the featured carousel)
  const goTo = useCallback((i) => {
    const el = ref.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior });
  }, [ref, behavior]);

  return { ...state, page, goTo };
}
