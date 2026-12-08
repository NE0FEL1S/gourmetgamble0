import React, { useState, useEffect, useMemo } from 'react';
import Modal from 'react-modal';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebaseConfig';
import recipePhoto from './recipePhotos';
import DishDetails from './DishDetails';
import Icon from './Icon';
import './Recipes.css';

// the same pick for everyone all day, a new one tomorrow
const dayIndex = (length) => Math.floor(Date.now() / 86400000) % Math.max(length, 1);

function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const [selectedRecipe, setSelectedRecipe] = useState(null);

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

  const cuisines = useMemo(() => {
    const counts = {};
    recipes.forEach((r) => {
      const origin = r.origin || 'Other';
      counts[origin] = (counts[origin] || 0) + 1;
    });
    return Object.keys(counts).sort().map((name) => ({ name, count: counts[name] }));
  }, [recipes]);

  const grouped = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const matches = recipes.filter((r) => {
      const origin = r.origin || 'Other';
      if (cuisine !== 'All' && origin !== cuisine) return false;
      if (!term) return true;
      return [r.nameOfDish, origin, r.nameOfUser].some((v) => String(v || '').toLowerCase().includes(term));
    });
    const groups = {};
    matches.forEach((r) => {
      const origin = r.origin || 'Other';
      (groups[origin] = groups[origin] || []).push(r);
    });
    return Object.keys(groups).sort().map((origin) => ({ origin, recipes: groups[origin] }));
  }, [recipes, searchTerm, cuisine]);

  const resultCount = grouped.reduce((n, g) => n + g.recipes.length, 0);

  return (
    <div className="recipes-page">
      <div className="page-band">
      <div className="page-band-inner">
      <header className="recipes-header">
        <h1 className="page-title">Recipes</h1>
        <p className="page-lede">
          {recipes.length
            ? `${recipes.length} dishes from ${cuisines.length} cuisines, shared by home cooks.`
            : 'Dishes from around the world, shared by home cooks.'}
        </p>
      </header>

      {loading && <div className="feature skeleton" style={{ height: 360 }} />}

      {recipeOfTheDay && (
        <section className="feature" aria-labelledby="feature-title">
          <div className="photo-frame feature-photo">
            <img src={recipePhoto(recipeOfTheDay)} alt="" />
            <span className="feature-tag">
              <Icon name="star" size={16} filled />
              Recipe of the day
            </span>
          </div>
          <div className="feature-body">
            <h2 id="feature-title" className="feature-title">{recipeOfTheDay.nameOfDish}</h2>
            <p className="feature-meta">
              {recipeOfTheDay.origin} · shared by {recipeOfTheDay.nameOfUser}
            </p>
            {recipeOfTheDay.description && (
              <p className="feature-desc">{recipeOfTheDay.description}</p>
            )}
            <button type="button" className="btn btn-primary btn-lg" onClick={() => setSelectedRecipe(recipeOfTheDay)}>
              Open the recipe
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </section>
      )}
      </div>
      </div>

      <div className="page">

      <div className="recipes-toolbar">
        <label className="search-field recipes-search">
          <span className="visually-hidden">Search recipes</span>
          <Icon name="search" />
          <input
            className="field"
            type="search"
            placeholder="Search by dish, cuisine or cook"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </label>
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
      </div>

      {!loading && resultCount === 0 && (
        <div className="empty-state">
          <h3>Nothing matches “{searchTerm}”</h3>
          <p>Try a dish name like “curry”, a cuisine like “Mexico”, or clear the search.</p>
        </div>
      )}

      {grouped.map(({ origin, recipes: list }) => (
        <section key={origin} className="cuisine-section" aria-labelledby={`cuisine-${origin}`}>
          <div className="cuisine-head">
            <h2 id={`cuisine-${origin}`} className="section-title">{origin}</h2>
            <span className="cuisine-head-count">{list.length} {list.length === 1 ? 'recipe' : 'recipes'}</span>
          </div>
          <div className="recipe-grid">
            {list.map((recipe) => (
              <button key={recipe.id} type="button" className="recipe-tile" onClick={() => setSelectedRecipe(recipe)}>
                <div className="photo-frame">
                  <img src={recipePhoto(recipe)} alt="" loading="lazy" decoding="async" />
                </div>
                <span className="recipe-tile-name">{recipe.nameOfDish}</span>
                <span className="recipe-tile-meta">by {recipe.nameOfUser}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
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
