import React, { useState, useEffect, useMemo } from 'react';
import Modal from 'react-modal';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebaseConfig';
import recipePhoto from './recipePhotos';
import DishDetails from './DishDetails';
import Icon from './Icon';
import recipeAuthor from './recipeAuthors';
import './Recipes.css';

// the same pick for everyone all day, a new one tomorrow
const dayIndex = (length) => Math.floor(Date.now() / 86400000) % Math.max(length, 1);

// how many ingredients the showcase lists before "+N more"
const SHOWCASE_INGREDIENTS = 5;
const hasPhoto = (recipe) => recipePhoto(recipe) !== recipePhoto(null);

function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  // a recipe drawn with "Try your luck"; null shows the recipe of the day
  const [luckyId, setLuckyId] = useState(null);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const snap = await getDocs(collection(db, 'recipes'));
        setRecipes(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error('Error fetching recipes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, []);

  const recipeOfTheDay = recipes.length ? recipes[dayIndex(recipes.length)] : null;
  const showcase = (luckyId && recipes.find((r) => r.id === luckyId)) || recipeOfTheDay;
  const isLucky = Boolean(showcase && recipeOfTheDay && showcase.id !== recipeOfTheDay.id);

  // draw another dish, never the one already showing; dishes with a photo first
  const tryYourLuck = () => {
    const others = recipes.filter((r) => r.id !== showcase?.id);
    const pool = others.filter(hasPhoto).length ? others.filter(hasPhoto) : others;
    if (pool.length) setLuckyId(pool[Math.floor(Math.random() * pool.length)].id);
  };

  const cuisines = useMemo(() => {
    const counts = {};
    recipes.forEach((r) => {
      const origin = r.origin || 'Other';
      counts[origin] = (counts[origin] || 0) + 1;
    });
    return Object.keys(counts).sort().map((name) => ({ name, count: counts[name] }));
  }, [recipes]);

  // one list, cuisine by cuisine, so a cuisine with a single dish does not
  // leave a row of empty space
  const shown = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return recipes
      .filter((r) => {
        const origin = r.origin || 'Other';
        if (cuisine !== 'All' && origin !== cuisine) return false;
        if (!term) return true;
        return [r.nameOfDish, origin, recipeAuthor(r)].some((v) => String(v || '').toLowerCase().includes(term));
      })
      .sort((a, b) => (a.origin || 'Other').localeCompare(b.origin || 'Other')
        || String(a.nameOfDish).localeCompare(String(b.nameOfDish)));
  }, [recipes, searchTerm, cuisine]);

  const browsing = cuisine === 'All' && !searchTerm.trim();
  const showcaseIngredients = showcase?.ingredients || [];
  const showcaseSteps = Array.isArray(showcase?.steps) ? showcase.steps.filter(Boolean) : [];

  return (
    <div className="recipes-page">
      <div className="page recipes-main">
        {/* the first screen: the title and the showcase, sized to the window,
            with the cuisine bar along its bottom edge */}
        <div className="recipes-first">
          <header className="recipes-header">
            <h1 className="page-title">Recipes</h1>
            <p className="page-lede">
              {recipes.length
                ? `${recipes.length} dishes from ${cuisines.length} cuisines, shared by home cooks.`
                : 'Dishes from around the world, shared by home cooks.'}
            </p>
          </header>

          {loading && <div className="showcase skeleton" />}

          {showcase && (
            <section className="showcase" aria-labelledby="showcase-title" aria-live="polite">
              <button
                type="button"
                className="showcase-photo"
                onClick={() => setSelectedRecipe(showcase)}
                aria-label={`Open ${showcase.nameOfDish}`}
              >
                <img key={showcase.id} src={recipePhoto(showcase)} alt="" />
                <span className="showcase-tag">
                  <Icon name={isLucky ? 'dice' : 'star'} size={15} filled={!isLucky} />
                  {isLucky ? 'Your lucky pick' : 'Recipe of the day'}
                </span>
              </button>

              <div className="showcase-body" key={showcase.id}>
                <h2 id="showcase-title" className="showcase-title">{showcase.nameOfDish}</h2>
                <p className="showcase-meta">{showcase.origin || 'Other'} · shared by {recipeAuthor(showcase)}</p>
                {showcase.description && <p className="showcase-desc">{showcase.description}</p>}

                <p className="showcase-facts">
                  {showcaseIngredients.length > 0 && (
                    <span><strong>{showcaseIngredients.length}</strong> ingredients</span>
                  )}
                  {showcaseSteps.length > 0 && (
                    <span><strong>{showcaseSteps.length}</strong> {showcaseSteps.length === 1 ? 'step' : 'steps'}</span>
                  )}
                  {showcase.video && (
                    <span><Icon name="play" size={14} filled /> Video</span>
                  )}
                </p>

                {showcaseIngredients.length > 0 && (
                  <ul className="showcase-ingredients" aria-label="Ingredients">
                    {showcaseIngredients.slice(0, SHOWCASE_INGREDIENTS).map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                    {showcaseIngredients.length > SHOWCASE_INGREDIENTS && (
                      <li className="is-more">+{showcaseIngredients.length - SHOWCASE_INGREDIENTS} more</li>
                    )}
                  </ul>
                )}

                <div className="showcase-actions">
                  <button type="button" className="btn btn-primary btn-lg" onClick={() => setSelectedRecipe(showcase)}>
                    Open the recipe
                    <Icon name="arrowRight" size={18} />
                  </button>
                  <button type="button" className="btn btn-lg showcase-luck" onClick={tryYourLuck}>
                    <Icon name="dice" size={18} />
                    Try your luck
                  </button>
                  {isLucky && (
                    <button type="button" className="btn btn-ghost showcase-back" onClick={() => setLuckyId(null)}>
                      Back to today’s pick
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="recipes-toolbar">
          <div className="cuisine-filter" role="group" aria-label="Cuisine">
            {[{ name: 'All', count: recipes.length }, ...cuisines].map(({ name, count }) => (
              <button
                key={name}
                type="button"
                className={`cuisine-chip${cuisine === name ? ' is-on' : ''}`}
                aria-pressed={cuisine === name}
                onClick={() => setCuisine(name)}
              >
                {name}
                <span className="cuisine-count">{count}</span>
              </button>
            ))}
          </div>
          <label className="search-field recipes-search">
            <span className="visually-hidden">Search recipes</span>
            <Icon name="search" />
            <input
              className="field"
              type="search"
              placeholder="Search recipes or cooks"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </label>
        </div>

        {!browsing && !loading && shown.length > 0 && (
          <p className="recipes-count">
            {shown.length} {shown.length === 1 ? 'recipe' : 'recipes'}
            {cuisine !== 'All' && ` from ${cuisine}`}
            {searchTerm.trim() && ` matching “${searchTerm.trim()}”`}
          </p>
        )}

        {!loading && shown.length === 0 && (
          <div className="empty-state">
            <h3>Nothing matches “{searchTerm}”{cuisine !== 'All' && ` in ${cuisine}`}</h3>
            <p>Try a dish name like “curry”, a cuisine like “Mexico”, or clear the search.</p>
          </div>
        )}

        <div className="recipe-book">
          {loading && Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="recipe-tile">
              <div className="photo-frame skeleton" />
              <div className="skeleton" style={{ height: 20, width: '70%' }} />
            </div>
          ))}

          {shown.map((recipe) => (
            <button key={recipe.id} type="button" className="recipe-tile" onClick={() => setSelectedRecipe(recipe)}>
              <div className="photo-frame">
                <img src={recipePhoto(recipe)} alt="" loading="lazy" decoding="async" />
              </div>
              <span className="recipe-tile-name">{recipe.nameOfDish}</span>
              <span className="recipe-tile-meta">{recipe.origin || 'Other'} · by {recipeAuthor(recipe)}</span>
            </button>
          ))}
        </div>
      </div>

      <Modal
        isOpen={!!selectedRecipe}
        onRequestClose={() => setSelectedRecipe(null)}
        contentLabel={selectedRecipe ? selectedRecipe.nameOfDish : 'Recipe'}
        className="gg-modal gg-modal-wide"
        overlayClassName="gg-overlay"
      >
        {selectedRecipe && (
          <DishDetails
            recipe={selectedRecipe}
            closeModal={() => setSelectedRecipe(null)}
            onSimilarDishClick={(id) => {
              const next = recipes.find((r) => r.id === id);
              if (next) setSelectedRecipe(next);
            }}
          />
        )}
      </Modal>
    </div>
  );
}

export default Recipes;
