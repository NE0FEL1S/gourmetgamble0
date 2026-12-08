import React, { useState, useEffect, useRef } from 'react';
import { collection, getDocs, doc, updateDoc, query, where } from 'firebase/firestore';
import ReactPlayer from 'react-player';
import { useNavigate } from 'react-router-dom';
import { db, auth } from './firebaseConfig';
import recipePhoto, { photoCredit } from './recipePhotos';
import Icon from './Icon';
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
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    setShowVideo(false);
    setNotice(null);
    setRating(0);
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

  const steps = Array.isArray(recipe.steps) ? recipe.steps.filter(Boolean) : [];
  const ingredients = recipe.ingredients || [];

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
            {recipe.nameOfUser && (
              <>
                {' · by '}
                {recipe.userId ? (
                  <button type="button" className="dish-author" onClick={openAuthor}>{recipe.nameOfUser}</button>
                ) : recipe.nameOfUser}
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
        <section className="dish-ingredients" aria-labelledby="ing-title">
          <h3 id="ing-title" className="dish-section-title">Ingredients</h3>
          <ul>
            {ingredients.map((name, i) => <li key={`${name}-${i}`}>{name}</li>)}
          </ul>
        </section>

        <div className="dish-method">
          {recipe.recipe && (
            <section aria-labelledby="measure-title">
              <h3 id="measure-title" className="dish-section-title">Measurements</h3>
              <p className="dish-measurements">{recipe.recipe}</p>
            </section>
          )}
          {steps.length > 0 && (
            <section aria-labelledby="steps-title">
              <h3 id="steps-title" className="dish-section-title">Method</h3>
              <ol className="dish-steps">
                {steps.map((step, i) => <li key={i}>{step}</li>)}
              </ol>
            </section>
          )}
        </div>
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
