import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebaseConfig';
import Modal from 'react-modal';
import AddRecipeModal from './AddRecipeModal';
import DishDetails from './DishDetails';
import RecipeSlideshow from './RecipeSlideshow';
import IngredientList from './IngredientList';
import SplashScreen from './SplashScreen';
import { dishPlaceholder } from './imageFallback';
import heroPlatter from './assets/hero-platter.webp';
import './Home.css';
import 'react-responsive-carousel/lib/styles/carousel.min.css';
import 'animate.css/animate.min.css'; // Import Animate.css

function Home() {
  const ingredientCardsRef = useRef(null);
  const filteredRecipesRef = useRef(null);
  const recipeListRef = useRef(null);
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  // the recipe open in the details popup, so a match can be read, not just seen
  const [openRecipe, setOpenRecipe] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [showSplash, setShowSplash] = useState(() => sessionStorage.getItem("splashComplete") !== "true");
  const [isMobile, setIsMobile] = useState(false);

  const fetchIngredients = useCallback(async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'ingredients'));
      const ingredientsList = querySnapshot.docs.map((doc) => doc.data());
      setIngredients(ingredientsList);
    } catch (error) {
      console.error("Error fetching ingredients:", error);
    }
  }, []);

  const fetchRecipes = useCallback(async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'recipes'));
      const recipesData = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setRecipes(recipesData);
    } catch (error) {
      console.error("Error fetching recipes:", error);
    }
  }, []);

  useEffect(() => {
    fetchIngredients();
    fetchRecipes();

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    // Set initial value
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Clean up the event listener on component unmount
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [fetchIngredients, fetchRecipes]);

  const scroll = (direction, ref, items) => {
    if (direction === 'left') {
      if (ref.current.scrollLeft === 0) {
        ref.current.scrollLeft = ref.current.scrollWidth;
      } else {
        ref.current.scrollBy({ left: -150, behavior: 'smooth' });
      }
    } else {
      if (ref.current.scrollLeft + ref.current.clientWidth >= ref.current.scrollWidth) {
        ref.current.scrollLeft = 0;
      } else {
        ref.current.scrollBy({ left: 150, behavior: 'smooth' });
      }
    }
  };

  const handleAddRecipe = (newRecipe) => {
    setRecipes((prevRecipes) => [...prevRecipes, newRecipe]);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const toggleIngredient = (ingredient) => {
    setSelectedIngredients((prevSelectedIngredients) => {
      if (prevSelectedIngredients.includes(ingredient)) {
        return prevSelectedIngredients.filter((item) => item !== ingredient);
      } else {
        return [...prevSelectedIngredients, ingredient];
      }
    });
  };

  const filteredIngredients = ingredients.filter((ingredient) =>
    ingredient.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRecipes = recipes.filter((recipe) =>
    selectedIngredients.every((ingredient) =>
      (recipe.ingredients || []).includes(ingredient)
    )
  );

  // The ingredient used by the most recipes: a one-tap way for a first-time
  // visitor to see the reverse search actually return something.
  const suggestion = useMemo(() => {
    // pantry basics match nearly everything, which shows nothing about the search
    const basics = new Set(['salt', 'pepper', 'water', 'oil', 'sugar', 'black pepper', 'cooking oil', 'olive oil']);
    const names = new Set(ingredients.map((i) => i.name).filter((n) => !basics.has(String(n).toLowerCase())));
    const counts = {};
    recipes.forEach((r) => (r.ingredients || []).forEach((name) => {
      if (names.has(name)) counts[name] = (counts[name] || 0) + 1;
    }));
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || null;
  }, [ingredients, recipes]);

  const handleSplashComplete = () => {
    setShowSplash(false);
    sessionStorage.setItem("splashComplete", "true");
  };

  return (
    <div className="container">
      { 
      showSplash ? (
        <SplashScreen onComplete={handleSplashComplete} />
      ) : 
      (
        <div className={`animate__animated animate__fadeIn`}>
          <main className="main-content">
            <div className="left-column">
              <h1 className="main-heading">
                Parlay Your Ingredients and Stake Your Meals.
              </h1>
              <p className="sub-heading">
                Parlay Your Ingredients and Stake Your Meals on Winning Recipes.
              </p>
              <input
                className="search-bar"
                type="text"
                placeholder="Search Ingredient Here"
                value={searchQuery}
                onChange={handleSearchChange}
              />
              <div className="ingredient-cards-container">
                <button
                  className="scroll-button left-scroll-button"
                  onClick={() => scroll('left', ingredientCardsRef)}
                >
                  {'<'}
                </button>
                <div className="ingredient-cards" ref={ingredientCardsRef}>
                  {filteredIngredients.map((ingredient, index) => (
                    <div
                      key={index}
                      className={`card ${selectedIngredients.includes(ingredient.name) ? 'selected-card' : ''}`}
                      onClick={() => toggleIngredient(ingredient.name)}
                    >
                      <img loading="lazy" decoding="async"
                        src={ingredient.imageURL}
                        alt={ingredient.name}
                        className="card-image"
                      />
                      <p>{ingredient.name}</p>
                    </div>
                  ))}
                </div>
                <button
                  className="scroll-button right-scroll-button"
                  onClick={() => scroll('right', ingredientCardsRef)}
                >
                  {'>'}
                </button>
              </div>
              {selectedIngredients.length === 0 && (
                <div className="how-it-works">
                  <h2>How it works</h2>
                  <ol>
                    <li><span>1</span>Tap the ingredients you already have.</li>
                    <li><span>2</span>Recipes that use all of them appear right here.</li>
                    <li><span>3</span>Tap more to narrow it down, or tap one again to remove it.</li>
                  </ol>
                  {suggestion && (
                    <button className="try-button" type="button" onClick={() => toggleIngredient(suggestion)}>
                      Try it with {suggestion}
                    </button>
                  )}
                </div>
              )}
              {selectedIngredients.length > 0 && (
                <div className="selection-bar">
                  <span>
                    {filteredRecipes.length === 0
                      ? `No recipe uses all of ${selectedIngredients.join(', ')} yet. Tap one to remove it.`
                      : `${filteredRecipes.length} recipe${filteredRecipes.length === 1 ? '' : 's'} with ${selectedIngredients.join(', ')}`}
                  </span>
                  <button type="button" className="clear-button" onClick={() => setSelectedIngredients([])}>
                    Start over
                  </button>
                </div>
              )}
              {filteredRecipes.length > 0 && selectedIngredients.length > 0 && (
                <div className="filtered-recipes-container">
                  <button
                    className="scroll-button left-scroll-button"
                    onClick={() => scroll('left', filteredRecipesRef)}
                  >
                    {'<'}
                  </button>
                  <div className="filtered-recipes" ref={filteredRecipesRef}>
                    {filteredRecipes.map((recipe) => (
                      <div
                        key={recipe.id}
                        className="filtered-recipe-card"
                        role="button"
                        tabIndex={0}
                        aria-label={`Open ${recipe.nameOfDish}`}
                        onClick={() => setOpenRecipe(recipe)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setOpenRecipe(recipe);
                          }
                        }}
                      >
                        <h2>{recipe.nameOfDish}</h2>
                        <img loading="lazy" decoding="async" src={recipe.photo || dishPlaceholder} alt={recipe.nameOfDish} className="filtered-recipe-photo" />
                        <IngredientList ingredients={recipe.ingredients} />
                      </div>
                    ))}
                  </div>
                  <button
                    className="scroll-button right-scroll-button"
                    onClick={() => scroll('right', filteredRecipesRef)}
                  >
                    {'>'}
                  </button>
                </div>
              )}
            </div>
            <div className="right-column">
              <div className="main-image">
                <img src={heroPlatter} alt="Taco Platter" className="main-image-content" />
                <div className="discover-more-container">
                  <button className="star-icon">★</button>
                  <button className="discover-button" onClick={() => setShowModal(true)}>Add Recipe</button>
                </div>
              </div>
              <div>
                <RecipeSlideshow />
              </div>
            </div>
          </main>
          <div className="recipe-list-container">
            <button
              className="scroll-button left-scroll-button"
              onClick={() => scroll('left', recipeListRef)}
            >
              {'<'}
            </button>
            <div className="recipe-list" ref={recipeListRef}>
              {(isMobile ? [...recipes, ...recipes] : recipes).map((recipe, index) => (
                <div key={index} className="recipe-card">
                  <h2>{recipe.nameOfDish}</h2>
                  <img loading="lazy" decoding="async" src={recipe.photo || dishPlaceholder} alt={recipe.nameOfDish} className="recipe-photo" />
                  <IngredientList ingredients={recipe.ingredients} />
                </div>
              ))}
            </div>
            <button
              className="scroll-button right-scroll-button"
              onClick={() => scroll('right', recipeListRef)}
            >
              {'>'}
            </button>
          </div>
          <AddRecipeModal showModal={showModal} setShowModal={setShowModal} onAddRecipe={handleAddRecipe} />
          {/* the same details popup the Recipes page uses */}
          <Modal
            isOpen={!!openRecipe}
            onRequestClose={() => setOpenRecipe(null)}
            contentLabel="Recipe Details"
            style={{
              overlay: { backgroundColor: 'rgba(0, 0, 0, 0.75)' },
              content: {
                top: '50%',
                left: '50%',
                right: 'auto',
                bottom: 'auto',
                marginRight: '-50%',
                transform: 'translate(-50%, -50%)',
                maxWidth: '90%',
                maxHeight: '90%',
                padding: '0px',
                borderRadius: '20px',
              },
            }}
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
          {/* The cooking chatbot is off in this copy: it called Groq straight
              from the browser, which puts the API key in every visitor's hands.
              It can come back behind a server function. */}
        </div>
      )}
    </div>
  );
}

export default Home;
