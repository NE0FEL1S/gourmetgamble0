import React, { useEffect, useMemo, useRef, useState } from 'react';
import recipePhoto from './recipePhotos';
import useScroller from './useScroller';
import Icon from './Icon';
import recipeAuthor from './recipeAuthors';

const SLIDES = 6;
const AUTOPLAY_MS = 5000;

// Six dishes from the book, a different set each day. Dishes without a photo
// of their own sit out, since the carousel is all about the picture.
function pickFeatured(recipes) {
  const withPhotos = recipes
    .filter((r) => recipePhoto(r) !== recipePhoto(null))
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));
  if (withPhotos.length <= SLIDES) return withPhotos;
  const day = Math.floor(Date.now() / 86400000);
  const start = (day * SLIDES) % withPhotos.length;
  return Array.from({ length: SLIDES }, (_, i) => withPhotos[(start + i) % withPhotos.length]);
}

function FeaturedDishes({ recipes, onOpen }) {
  const trackRef = useRef(null);
  const dishes = useMemo(() => pickFeatured(recipes), [recipes]);
  const { index, goTo } = useScroller(trackRef, dishes.length);
  const [paused, setPaused] = useState(false);

  // turn the page every few seconds, unless the visitor is looking closely
  useEffect(() => {
    if (paused || dishes.length < 2) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => goTo((index + 1) % dishes.length), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [paused, index, dishes.length, goTo]);

  if (dishes.length === 0) return null;

  return (
    <section
      className="featured"
      aria-labelledby="featured-title"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="featured-head">
        <h2 id="featured-title" className="featured-title">Featured dishes</h2>
        <div className="featured-arrows">
          <button type="button" className="carousel-arrow" onClick={() => goTo((index - 1 + dishes.length) % dishes.length)} aria-label="Previous dish">
            <Icon name="chevronLeft" size={18} />
          </button>
          <button type="button" className="carousel-arrow" onClick={() => goTo((index + 1) % dishes.length)} aria-label="Next dish">
            <Icon name="chevronRight" size={18} />
          </button>
        </div>
      </div>

      <div className="featured-stage">
        <div className="featured-track" ref={trackRef}>
          {dishes.map((dish, i) => (
            <button
              key={dish.id}
              type="button"
              className="featured-slide"
              aria-roledescription="slide"
              aria-label={`${dish.nameOfDish}, ${i + 1} of ${dishes.length}`}
              tabIndex={i === index ? 0 : -1}
              onClick={() => onOpen(dish)}
            >
              <img src={recipePhoto(dish)} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
              <span className="featured-caption">
                <span className="featured-name">{dish.nameOfDish}</span>
                <span className="featured-meta">
                  {dish.origin}
                  {recipeAuthor(dish) ? ` · by ${recipeAuthor(dish)}` : ''}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="featured-dots" role="group" aria-label="Choose a dish">
          {dishes.map((dish, i) => (
            <button
              key={dish.id}
              type="button"
              className={`featured-dot${i === index ? ' is-on' : ''}`}
              aria-label={`Show ${dish.nameOfDish}`}
              aria-current={i === index}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedDishes;
