import React, { useState, useEffect, useRef, useLayoutEffect, useCallback, useMemo } from 'react';
import Modal from 'react-modal';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebaseConfig';
import recipePhoto from './recipePhotos';
import AddRecipeModal from './AddRecipeModal';
import DishDetails from './DishDetails';
import SplashScreen from './SplashScreen';
import Icon from './Icon';
import './Home.css';

const COLLAPSED_COUNT = 12;

// Pantry basics match nearly everything, so they make a poor first suggestion.
const BASICS = new Set(['salt', 'pepper', 'water', 'oil', 'sugar', 'black pepper', 'ground pepper', 'cooking oil', 'olive oil', 'cornstarch', 'flour', 'soy sauce']);
const isBasic = (name) => (BASICS.has(String(name).toLowerCase()) ? 1 : 0);

// Results move to their new place instead of jumping there: each tile
// remembers where it was and slides from there (FLIP). New tiles fade in.
function useReRank(containerRef, key) {
  const previous = useRef(new Map());
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hadLayout = previous.current.size > 0;
    const next = new Map();
    Array.from(container.children).forEach((child) => {
      const id = child.dataset.flip;
      if (!id) return;
      const box = { x: child.offsetLeft, y: child.offsetTop };
      next.set(id, box);
      if (reduce || !hadLayout || typeof child.animate !== 'function') return;
      const before = previous.current.get(id);
      if (before) {
        const dx = before.x - box.x;
        const dy = before.y - box.y;
        if (dx || dy) {
          child.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
            { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
          );
        }
      } else {
        child.animate(
          [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
          { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
        );
      }
    });
    previous.current = next;
  }, [containerRef, key]);
}

function joinNames(names) {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function Home({ onSignIn }) {
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [openRecipe, setOpenRecipe] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState([]);
  const [showAllIngredients, setShowAllIngredients] = useState(false);
  const [showSplash, setShowSplash] = useState(() => sessionStorage.getItem('splashComplete') !== 'true');
  const resultsRef = useRef(null);
  const gridRef = useRef(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const [ingredientSnap, recipeSnap] = await Promise.all([
        getDocs(collection(db, 'ingredients')),
        getDocs(collection(db, 'recipes')),
      ]);
      // the shared list has a few ingredients entered twice; show each once
      const seen = new Set();
      setIngredients(ingredientSnap.docs.map((doc) => doc.data()).filter((ingredient) => {
        const key = String(ingredient.name || '').trim().toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      }));
      setRecipes(recipeSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error loading ingredients and recipes:', error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleIngredient = (name) => {
    setSelected((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]));
  };

  // how many recipes use each ingredient: the most useful ones come first
  const usage = useMemo(() => {
    const counts = {};
    recipes.forEach((r) => (r.ingredients || []).forEach((name) => {
      counts[name] = (counts[name] || 0) + 1;
    }));
    return counts;
  }, [recipes]);

  const visibleIngredients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = ingredients
      .filter((ingredient) => ingredient.name.toLowerCase().includes(query))
      .sort((a, b) => isBasic(a.name) - isBasic(b.name)
        || (usage[b.name] || 0) - (usage[a.name] || 0)
        || a.name.localeCompare(b.name));
    if (query || showAllIngredients) return matches;
    return matches.slice(0, COLLAPSED_COUNT);
  }, [ingredients, searchQuery, showAllIngredients, usage]);

  // every recipe scored by how many of the picked ingredients it uses
  const ranked = useMemo(() => {
    if (selected.length === 0) return recipes.map((recipe) => ({ recipe, uses: 0 }));
    return recipes
      .map((recipe) => ({
        recipe,
        uses: selected.filter((name) => (recipe.ingredients || []).includes(name)).length,
      }))
      .filter((entry) => entry.uses > 0)
      .sort((a, b) => b.uses - a.uses);
  }, [recipes, selected]);

  const fullMatches = selected.length ? ranked.filter((entry) => entry.uses === selected.length).length : 0;
  const partialMatches = ranked.length - fullMatches;

  const suggestion = useMemo(() => {
    const names = ingredients.map((i) => i.name).filter((n) => !isBasic(n) && usage[n]);
    return names.sort((a, b) => usage[b] - usage[a])[0] || null;
  }, [ingredients, usage]);

  useReRank(gridRef, `${selected.join('|')}#${recipes.length}`);

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const countLabel = (() => {
    if (selected.length === 0) return `${recipes.length === 1 ? 'recipe' : 'recipes'} in the book`;
    const noun = fullMatches === 1 ? 'recipe uses' : 'recipes use';
    if (selected.length === 1) return `${noun} ${selected[0]}`;
    if (selected.length === 2) return `${noun} both`;
    return `${noun} all ${selected.length}`;
  })();

  const handleSplashComplete = () => {
    setShowSplash(false);
    sessionStorage.setItem('splashComplete', 'true');
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  const hiddenCount = ingredients.length - COLLAPSED_COUNT;

  return (
    <div className="home">
      <div className="page home-top">
        <section className="picker" aria-labelledby="picker-title">
          <h1 id="picker-title" className="page-title">What’s in your kitchen tonight?</h1>
          <p className="page-lede">
            Parlay what you have into dinner. Pick your ingredients and the recipes that use them rise to the top.
          </p>

          <label className="search-field picker-search">
            <span className="visually-hidden">Search ingredients</span>
            <Icon name="search" />
            <input
              className="field"
              type="search"
              placeholder="Search ingredients: chicken, garlic, pineapple…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>

          <div className="ingredient-grid" role="group" aria-label="Ingredients">
            {loading && Array.from({ length: 12 }, (_, i) => <div key={i} className="ingredient-tile skeleton" />)}
            {visibleIngredients.map((ingredient) => {
              const isOn = selected.includes(ingredient.name);
              return (
                <button
                  key={ingredient.name}
                  type="button"
                  className={`ingredient-tile${isOn ? ' is-on' : ''}`}
                  aria-pressed={isOn}
                  onClick={() => toggleIngredient(ingredient.name)}
                >
                  <span className="ingredient-mark" aria-hidden="true">
                    {isOn && <Icon name="check" size={13} />}
                  </span>
                  <img
                    src={ingredient.imageURL}
                    alt=""
                    className="ingredient-photo"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="ingredient-name">{ingredient.name}</span>
                </button>
              );
            })}
          </div>

          {loadFailed && (
            <div className="empty-state picker-failed" role="alert">
              <h3>The pantry didn’t open</h3>
              <p>We couldn’t reach the recipe book. Check your connection and try again.</p>
              <button type="button" className="btn btn-secondary" onClick={fetchData}>Try again</button>
            </div>
          )}

          {!loading && !loadFailed && visibleIngredients.length === 0 && (
            <p className="picker-empty">
              No ingredient called “{searchQuery}” yet. Try a shorter word, like “chick”.
            </p>
          )}

          {!searchQuery && hiddenCount > 0 && (
            <button type="button" className="btn btn-secondary picker-more" onClick={() => setShowAllIngredients((v) => !v)}>
              {showAllIngredients ? 'Show fewer ingredients' : `Show all ${ingredients.length} ingredients`}
            </button>
          )}
        </section>

        <aside className="slip" aria-labelledby="slip-title" aria-live="polite">
          <div className="slip-head">
            <h2 id="slip-title" className="slip-title">Your parlay</h2>
            {selected.length > 0 && (
              <button type="button" className="btn btn-ghost slip-clear" onClick={() => setSelected([])}>
                Clear
              </button>
            )}
          </div>

          {selected.length === 0 ? (
            <p className="slip-empty">
              Nothing picked yet. Tap the ingredients you have and the recipes that use them count up here.
            </p>
          ) : (
            <ul className="slip-legs">
              {selected.map((name) => (
                <li key={name} className="slip-leg">
                  <span>{name}</span>
                  <button type="button" className="icon-btn slip-remove" onClick={() => toggleIngredient(name)} aria-label={`Remove ${name}`}>
                    <Icon name="x" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="slip-total">
            <span className="slip-count">{selected.length ? fullMatches : recipes.length}</span>
            <span className="slip-count-label">{countLabel}</span>
            {selected.length > 1 && partialMatches > 0 && (
              <span className="slip-partial">{partialMatches} more use some of them</span>
            )}
          </div>

          {selected.length === 0 ? (
            suggestion && (
              <button type="button" className="btn btn-dark btn-block btn-lg" onClick={() => toggleIngredient(suggestion)}>
                Try it with {suggestion}
              </button>
            )
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-block btn-lg"
              onClick={scrollToResults}
              disabled={ranked.length === 0}
            >
              {fullMatches > 0
                ? `See the ${fullMatches} ${fullMatches === 1 ? 'recipe' : 'recipes'}`
                : ranked.length > 0 ? 'See the closest matches' : 'No matches yet'}
              <Icon name="arrowDown" size={18} />
            </button>
          )}
        </aside>
      </div>

      {/* phones: the slip's total rides along the bottom from the first screen */}
      {!loading && !loadFailed && (
        <div className="slip-bar" aria-hidden="true">
          <span>
            {selected.length === 0 ? (
              <><strong>{recipes.length}</strong> {recipes.length === 1 ? 'recipe' : 'recipes'} in the book</>
            ) : fullMatches > 0 || ranked.length === 0 ? (
              <><strong>{fullMatches}</strong> {fullMatches === 1 ? 'recipe' : 'recipes'} · {selected.length} picked</>
            ) : (
              <><strong>{ranked.length}</strong> close {ranked.length === 1 ? 'match' : 'matches'} · {selected.length} picked</>
            )}
          </span>
          {selected.length === 0 ? (
            suggestion && (
              <button type="button" className="btn btn-primary" tabIndex={-1} onClick={() => toggleIngredient(suggestion)}>
                Try {suggestion}
              </button>
            )
          ) : (
            <button type="button" className="btn btn-primary" tabIndex={-1} onClick={scrollToResults} disabled={ranked.length === 0}>
              See them
            </button>
          )}
        </div>
      )}

      <section className="page results" ref={resultsRef} aria-labelledby="results-title">
        <div className="results-head">
          <h2 id="results-title" className="section-title">
            {selected.length === 0 ? 'Every recipe in the book' : fullMatches > 0 ? 'Best matches' : 'Closest matches'}
          </h2>
          {selected.length > 0 && (
            <p className="results-note">
              Ranked by how many of {joinNames(selected)} they use.
            </p>
          )}
        </div>

        {selected.length > 0 && ranked.length === 0 ? (
          <div className="empty-state">
            <h3>No recipe uses {joinNames(selected)} yet</h3>
            <p>Remove an ingredient from your parlay, or be the first to share a recipe with them.</p>
          </div>
        ) : (
          <div className="recipe-grid" ref={gridRef}>
            {loading && Array.from({ length: 10 }, (_, i) => (
              <div key={`s${i}`} className="recipe-tile">
                <div className="photo-frame skeleton" />
                <div className="skeleton" style={{ height: 20, width: '70%' }} />
              </div>
            ))}
            {ranked.map(({ recipe, uses }) => (
              <button
                key={recipe.id}
                data-flip={recipe.id}
                type="button"
                className="recipe-tile"
                onClick={() => setOpenRecipe(recipe)}
              >
                <div className="photo-frame">
                  <img src={recipePhoto(recipe)} alt="" loading="lazy" decoding="async" />
                  {selected.length > 0 && (
                    <span className={`chip match-chip${uses === selected.length ? ' chip-full' : ''}`}>
                      {uses === selected.length ? <><Icon name="check" size={13} />Uses all</> : `${uses} of ${selected.length}`}
                    </span>
                  )}
                </div>
                <span className="recipe-tile-name">{recipe.nameOfDish}</span>
                <span className="recipe-tile-meta">
                  {(recipe.ingredients || []).slice(0, 3).join(' · ')}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="share-band" aria-labelledby="share-title">
        <div className="share-inner">
          <div>
            <h2 id="share-title" className="share-title">Cooked something worth betting on?</h2>
            <p className="share-copy">Add your recipe to the book so other cooks can match their ingredients to it.</p>
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setShowAddRecipe(true)}>
            <Icon name="plus" size={18} />
            Share a recipe
          </button>
        </div>
      </section>

      <AddRecipeModal
        showModal={showAddRecipe}
        setShowModal={setShowAddRecipe}
        onAddRecipe={(added) => setRecipes((prev) => [...prev, added])}
        onSignIn={onSignIn}
      />

      <Modal
        isOpen={!!openRecipe}
        onRequestClose={() => setOpenRecipe(null)}
        contentLabel={openRecipe ? openRecipe.nameOfDish : 'Recipe'}
        className="gg-modal gg-modal-wide"
        overlayClassName="gg-overlay"
      >
        {openRecipe && (
          <DishDetails
            recipe={openRecipe}
            closeModal={() => setOpenRecipe(null)}
            onSimilarDishClick={(id) => {
              const next = recipes.find((r) => r.id === id);
              if (next) setOpenRecipe(next);
            }}
          />
        )}
      </Modal>
    </div>
  );
}

export default Home;
