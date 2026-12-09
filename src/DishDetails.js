import React, { useState, useEffect, useRef, useMemo } from 'react';
import { collection, getDocs, doc, updateDoc, query, where } from 'firebase/firestore';
import ReactPlayer from 'react-player';
import { useNavigate } from 'react-router-dom';
import { db, auth } from './firebaseConfig';
import recipePhoto, { photoCredit } from './recipePhotos';
import ingredientPhoto from './ingredientPhotos';
import { parseMeasurements, cleanStep } from './recipeText';
import Icon from './Icon';
import recipeAuthor, { authorHasProfile } from './recipeAuthors';
import './DishDetails.css';

// The signed-in cook's profile document, or a message saying why there is none.
async function findMyProfile(action) {
  const user = auth.currentUser;
  if (!user) return { error: `Sign in to ${action}.` };
  const snap = await getDocs(query(collection(db, 'users'), where('uid', '==', user.uid)));
  if (snap.empty) return { error: 'We could not find your profile. Try signing out and in again.' };
  const profileDoc = snap.docs[0];
  return { ref: doc(db, 'users', profileDoc.id), data: profileDoc.data() };
}

const DishDetails = ({ closeModal, recipe, onSimilarDishClick }) => {
  const [similarDishes, setSimilarDishes] = useState([]);
  const [showVideo, setShowVideo] = useState(false);
  const [notice, setNotice] = useState(null); // { kind: 'error' | 'ok', text }
  const [rating, setRating] = useState(0);
  const [average, setAverage] = useState({ score: 0, count: 0 });
  const [saving, setSaving] = useState(false);
  const [got, setGot] = useState(() => new Set()); // measurements ticked off
  const [done, setDone] = useState(() => new Set()); // steps marked done
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    setShowVideo(false);
    setNotice(null);
    setRating(0);
    setGot(new Set());
    setDone(new Set());
    scrollRef.current?.closest('.gg-modal')?.scrollTo({ top: 0 });

    const load = async () => {
      try {
        const [recipeSnap, userSnap] = await Promise.all([
          getDocs(collection(db, 'recipes')),
          getDocs(collection(db, 'users')),
        ]);
        if (cancelled) return;

        const mine = recipe.ingredients || [];
        setSimilarDishes(
          recipeSnap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .filter((r) => r.nameOfDish !== recipe.nameOfDish)
            .filter((r) => (r.ingredients || []).filter((i) => mine.includes(i)).length >= 5)
            .slice(0, 4)
        );

        let count = 0;
        let total = 0;
        userSnap.forEach((d) => {
          (d.data().reviews || []).forEach((review) => {
            if (review.recipeId === recipe.id) {
              count += 1;
              total += review.rating;
            }
          });
        });
        setAverage({ score: count ? total / count : 0, count });
      } catch (error) {
        console.error('Error loading dish details:', error);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [recipe]);

  const addToFavorites = async () => {
    setSaving(true);
    try {
      const profile = await findMyProfile('save favourites');
      if (profile.error) return setNotice({ kind: 'error', text: profile.error });
      const favorites = profile.data.favorites || [];
      if (favorites.includes(recipe.id)) {
        return setNotice({ kind: 'ok', text: 'Already in your favourites.' });
      }
      await updateDoc(profile.ref, { favorites: [...favorites, recipe.id] });
      setNotice({ kind: 'ok', text: 'Saved to your favourites.' });
    } catch (error) {
      console.error('Error adding to favorites:', error);
      setNotice({ kind: 'error', text: 'Could not save that just now. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const saveRating = async () => {
    if (!rating) return setNotice({ kind: 'error', text: 'Pick one to five stars first.' });
    setSaving(true);
    try {
      const profile = await findMyProfile('rate recipes');
      if (profile.error) return setNotice({ kind: 'error', text: profile.error });
      const reviews = [...(profile.data.reviews || [])];
      const index = reviews.findIndex((r) => r.recipeId === recipe.id);
      if (index !== -1) reviews[index] = { ...reviews[index], rating };
      else reviews.push({ recipeId: recipe.id, rating });
      await updateDoc(profile.ref, { reviews });
      setNotice({ kind: 'ok', text: `Thanks. You rated it ${rating} out of 5.` });
    } catch (error) {
      console.error('Error adding review:', error);
      setNotice({ kind: 'error', text: 'Could not save your rating. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const openAuthor = () => {
    if (!recipe.userId) return;
    closeModal();
    navigate(`/profile/${recipe.userId}`);
  };

  const ingredients = recipe.ingredients || [];
  const amounts = useMemo(() => parseMeasurements(recipe.recipe), [recipe.recipe]);
  const amountCount = amounts.filter((a) => !a.heading).length;
  const steps = (Array.isArray(recipe.steps) ? recipe.steps : []).map(cleanStep).filter(Boolean);
  const toggle = (setter, i) => setter((prev) => {
    const next = new Set(prev);
    if (next.has(i)) next.delete(i); else next.add(i);
    return next;
  });

  return (
    <article className="dish" ref={scrollRef}>
      <button type="button" className="icon-btn gg-modal-close" onClick={closeModal} aria-label="Close">
        <Icon name="x" />
      </button>

      <header className="dish-hero">
        <div className="dish-media">
          {showVideo && recipe.video ? (
            <div className="dish-video">
              <ReactPlayer url={recipe.video} playing controls width="100%" height="100%" />
            </div>
          ) : (
            <figure className="dish-figure">
              <div className="photo-frame dish-photo">
                <img src={recipePhoto(recipe)} alt={recipe.nameOfDish} />
              </div>
              {photoCredit(recipe) && (
                <figcaption className="dish-credit">
                  Stand-in photo by {photoCredit(recipe).author},{' '}
                  <a href={photoCredit(recipe).source} target="_blank" rel="noreferrer">{photoCredit(recipe).license}</a>
                </figcaption>
              )}
            </figure>
          )}
          {recipe.video && (
            <div className="dish-media-tabs" role="group" aria-label="Show">
              <button type="button" className={!showVideo ? 'is-on' : ''} aria-pressed={!showVideo} onClick={() => setShowVideo(false)}>
                <Icon name="image" size={16} /> Photo
              </button>
              <button type="button" className={showVideo ? 'is-on' : ''} aria-pressed={showVideo} onClick={() => setShowVideo(true)}>
                <Icon name="play" size={16} /> Video
              </button>
            </div>
          )}
        </div>

        <div className="dish-summary">
          <h2 className="dish-title">{recipe.nameOfDish}</h2>
          <p className="dish-byline">
            {recipe.origin}
            {recipeAuthor(recipe) && (
              <>
                {' · by '}
                {authorHasProfile(recipe) ? (
                  <button type="button" className="dish-author" onClick={openAuthor}>{recipeAuthor(recipe)}</button>
                ) : recipeAuthor(recipe)}
              </>
            )}
          </p>

          <p className="dish-average">
            <span className="dish-stars" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <Icon key={n} name="star" size={18} filled={n <= Math.round(average.score)} />
              ))}
            </span>
            {average.count
              ? `${average.score.toFixed(1)} from ${average.count} ${average.count === 1 ? 'rating' : 'ratings'}`
              : 'No ratings yet'}
          </p>

          {recipe.description && <p className="dish-description">{recipe.description}</p>}

          <div className="dish-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={addToFavorites} disabled={saving}>
              <Icon name="heart" size={18} />
              Save to favourites
            </button>
          </div>

          <div className="dish-rate">
            <span className="dish-rate-label" id="rate-label">Your rating</span>
            <div className="dish-rate-stars" role="group" aria-labelledby="rate-label">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`star-btn${n <= rating ? ' is-on' : ''}`}
                  aria-pressed={n === rating}
                  aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
                  onClick={() => setRating(n)}
                >
                  <Icon name="star" size={24} filled={n <= rating} />
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-secondary" onClick={saveRating} disabled={saving}>
              Save rating
            </button>
          </div>

          {notice && (
            <p className={notice.kind === 'error' ? 'form-error' : 'form-note'} role="status">
              {notice.text}
            </p>
          )}
        </div>
      </header>

      <div className="dish-body">
        {ingredients.length > 0 && (
          <section className="dish-ingredients" aria-labelledby="ing-title">
            <div className="dish-section-head">
              <h3 id="ing-title" className="dish-section-title">Ingredients</h3>
              <span className="dish-section-count">{ingredients.length} {ingredients.length === 1 ? 'item' : 'items'}</span>
            </div>
            <ul className="dish-ing-grid">
              {ingredients.map((name, i) => {
                const photo = ingredientPhoto({ name });
                return (
                  <li key={`${name}-${i}`} className="dish-ing">
                    <span className="dish-ing-photo">
                      {photo ? <img src={photo} alt="" loading="lazy" decoding="async" /> : <Icon name="utensils" size={18} />}
                    </span>
                    <span className="dish-ing-name">{name}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {amounts.length > 0 || steps.length > 0 ? (
          <div className={`dish-cook${amounts.length && steps.length ? '' : ' is-single'}`}>
            {amounts.length > 0 && (
              <section className="dish-amounts" aria-labelledby="measure-title">
                <div className="dish-section-head">
                  <h3 id="measure-title" className="dish-section-title">Measurements</h3>
                  <span className="dish-section-count">
                    {got.size ? `${got.size} of ${amountCount} ready` : 'Tick off as you go'}
                  </span>
                </div>
                <ul className="dish-amount-list">
                  {amounts.map((item, i) => (item.heading ? (
                    <li key={i} className="dish-amount-heading">{item.heading}</li>
                  ) : (
                    <li key={i}>
                      <label className={`dish-amount${got.has(i) ? ' is-got' : ''}`}>
                        <input type="checkbox" className="dish-check-input" checked={got.has(i)} onChange={() => toggle(setGot, i)} />
                        <span className="dish-check" aria-hidden="true"><Icon name="check" size={14} /></span>
                        <span className="dish-amount-text">
                          {item.qty && <strong className="dish-qty">{item.qty}</strong>}
                          {item.qty && item.text && ' '}
                          {item.text}
                        </span>
                      </label>
                    </li>
                  )))}
                </ul>
              </section>
            )}

            {steps.length > 0 && (
              <section className="dish-method" aria-labelledby="steps-title">
                <div className="dish-section-head">
                  <h3 id="steps-title" className="dish-section-title">Method</h3>
                  <span className="dish-section-count">
                    {done.size ? `${done.size} of ${steps.length} done` : `${steps.length} ${steps.length === 1 ? 'step' : 'steps'}`}
                  </span>
                </div>
                <ol className="dish-steps">
                  {steps.map((step, i) => (
                    <li key={i} className={done.has(i) ? 'is-done' : ''}>
                      <button
                        type="button"
                        className="dish-step-num"
                        aria-pressed={done.has(i)}
                        aria-label={`Step ${i + 1} done`}
                        title={done.has(i) ? 'Mark as not done' : 'Mark as done'}
                        onClick={() => toggle(setDone, i)}
                      >
                        {done.has(i) ? <Icon name="check" size={18} /> : i + 1}
                      </button>
                      <p className="dish-step-text">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        ) : (
          <p className="dish-empty">
            {recipeAuthor(recipe) || 'The cook'} hasn’t written out the measurements or the method for this one yet.
          </p>
        )}
      </div>

      {similarDishes.length > 0 && (
        <section className="dish-similar" aria-labelledby="similar-title">
          <h3 id="similar-title" className="dish-section-title">Cook this next</h3>
          <div className="dish-similar-grid">
            {similarDishes.map((dish) => (
              <button key={dish.id} type="button" className="recipe-tile" onClick={() => onSimilarDishClick(dish.id)}>
                <div className="photo-frame">
                  <img src={recipePhoto(dish)} alt="" loading="lazy" decoding="async" />
                </div>
                <span className="recipe-tile-name">{dish.nameOfDish}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};

export default DishDetails;
