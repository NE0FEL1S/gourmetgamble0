import React, { useState, useEffect, useMemo, useRef } from 'react';
import Modal from 'react-modal';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from './firebaseConfig';
import Icon from './Icon';
import './AddRecipeModal.css';
import { debounce } from 'lodash';

const AddRecipeModal = ({ showModal, setShowModal, onAddRecipe = () => {}, onSignIn }) => {
  const [nameOfDish, setNameOfDish] = useState('');
  const [origin, setOrigin] = useState('');
  const [nameOfUser, setNameOfUser] = useState('');
  const [photo, setPhoto] = useState('');
  const [video, setVideo] = useState('');
  const [recipe, setRecipe] = useState('');
  const [description, setDescription] = useState('');
  const [recipeSteps, setRecipeSteps] = useState([{ value: '' }]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [availableIngredients, setAvailableIngredients] = useState([]);
  const [newIngredientName, setNewIngredientName] = useState('');
  const [newIngredientImageURL, setNewIngredientImageURL] = useState('');
  const [showNewIngredientForm, setShowNewIngredientForm] = useState(false);
  const [ingredientError, setIngredientError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const newIngredientFormRef = useRef(null); // Reference to the new ingredient form

  const countries = [
    'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina', 'Armenia',
    'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium',
    'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria',
    'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cambodia', 'Cameroon', 'Canada', 'Central African Republic', 'Chad',
    'Chile', 'China', 'Colombia', 'Comoros', 'Congo (Congo-Brazzaville)', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus',
    'Czechia (Czech Republic)', 'Democratic Republic of the Congo', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
    'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini (fmr. "Swaziland")', 'Ethiopia',
    'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea',
    'Guinea-Bissau', 'Guyana', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland',
    'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan', 'Laos',
    'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi',
    'Malaysia', 'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova',
    'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar (formerly Burma)', 'Namibia', 'Nauru', 'Nepal',
    'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia (formerly Macedonia)',
    'Norway', 'Oman', 'Pakistan', 'Palau', 'Palestine State', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines',
    'Poland', 'Portugal', 'Qatar', 'Romania', 'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines',
    'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore',
    'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka',
    'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste', 'Togo',
    'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu', 'Uganda', 'Ukraine', 'United Arab Emirates',
    'United Kingdom', 'United States of America', 'Uruguay', 'Uzbekistan', 'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam',
    'Yemen', 'Zambia', 'Zimbabwe'
  ];


  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'ingredients'));
        const ingredientsList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          name: doc.data().name,
          imageURL: doc.data().imageURL,
        }));
        setAvailableIngredients(ingredientsList);
      } catch (error) {
        console.error('Error fetching ingredients: ', error);
      }
    };

    fetchIngredients();

    const authUnsubscribe = onAuthStateChanged(auth, (user) => setCurrentUser(user));

    return () => {
      authUnsubscribe();
    };
  }, []);

  useEffect(() => {
    if (showNewIngredientForm) {
      newIngredientFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [showNewIngredientForm]);
  
  const filteredIngredients = useMemo(() => {
    return availableIngredients.filter((ingredient) =>
      ingredient.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [availableIngredients, searchQuery]);

  const handleIngredientChange = (ingredientName) => {
    setSelectedIngredients((prevSelected) =>
      prevSelected.includes(ingredientName)
        ? prevSelected.filter((item) => item !== ingredientName)
        : [...prevSelected, ingredientName]
    );
  };

  const addNewIngredient = async () => {
    setIngredientError(null);
    if (newIngredientName.trim() === '') {
      setIngredientError('Enter a name for the new ingredient.');
      return;
    }

    if (!isValidImageUrl(newIngredientImageURL.trim())) {
      setIngredientError('Enter a link to an image (a URL starting with http:// or https://).');
      return;
    }

    try {
      const docRef = await addDoc(collection(db, 'ingredients'), {
        name: newIngredientName.trim(),
        imageURL: newIngredientImageURL.trim(),
      });
      const newIngredientId = docRef.id;
      setAvailableIngredients((prevIngredients) => [
        ...prevIngredients,
        { id: newIngredientId, name: newIngredientName.trim(), imageURL: newIngredientImageURL.trim() },
      ]);
      setSelectedIngredients((prevSelected) => [...prevSelected, newIngredientName.trim()]);
      setNewIngredientName('');
      setNewIngredientImageURL('');
      setShowNewIngredientForm(false);
    } catch (error) {
      console.error('Error adding new ingredient: ', error);
      setIngredientError('Could not add the ingredient. Please try again.');
    }
  };

  // Image links often carry a query string or no extension at all (CDNs,
  // Google Images), so accept any http(s) URL rather than guess by extension.
  const isValidImageUrl = (url) => {
    try {
      return ['http:', 'https:'].includes(new URL(url).protocol);
    } catch {
      return false;
    }
  };

  const handleStepChange = (value, index) => {
    const newSteps = [...recipeSteps];
    newSteps[index].value = value;
    setRecipeSteps(newSteps);
  };

  const addStep = () => {
    setRecipeSteps([...recipeSteps, { value: '' }]);
  };

  const removeStep = (index) => {
    setRecipeSteps(recipeSteps.filter((_, i) => i !== index));
  };

  const debouncedSearch = useMemo(
    () => debounce((value) => setSearchQuery(value), 300),
    []
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsLoading(true);
    setError(null);
    let saved;
    try {
      const newRecipe = {
        nameOfDish,
        origin,
        nameOfUser,
        userId: currentUser?.uid || '',
        photo,
        video,
        recipe,
        description,
        ingredients: selectedIngredients,
        steps: recipeSteps.map(step => step.value).filter((step) => step.trim()),
      };
      const docRef = await addDoc(collection(db, 'recipes'), newRecipe);
      saved = { id: docRef.id, ...newRecipe };
      setNameOfDish('');
      setOrigin('');
      setNameOfUser('');
      setPhoto('');
      setVideo('');
      setRecipe('');
      setDescription('');
      setRecipeSteps([{ value: '' }]);
      setSelectedIngredients([]);
      setSearchQuery('');
    } catch (error) {
      setError('Could not save the recipe. Please try again.');
      console.error('Error adding document: ', error);
    } finally {
      setIsLoading(false);
    }
    // outside the try: once the recipe is saved, a problem showing it must not
    // read as a failed save, or the user submits it again
    if (saved) {
      onAddRecipe(saved);
      setShowModal(false);
    }
  };

  const close = () => setShowModal(false);

  return (
    <Modal
      isOpen={showModal}
      onRequestClose={close}
      contentLabel="Share a recipe"
      className="gg-modal add-recipe"
      overlayClassName="gg-overlay"
    >
      <button type="button" className="icon-btn gg-modal-close" onClick={close} aria-label="Close">
        <Icon name="x" />
      </button>

      {!currentUser ? (
        <div className="add-recipe-signed-out">
          <h2 className="gg-modal-title">Share a recipe</h2>
          <p className="gg-modal-lede">Sign in first, so your recipe is saved to your profile and other cooks can follow you.</p>
          <div className="add-recipe-actions">
            <button type="button" className="btn btn-ghost" onClick={close}>Not now</button>
            <button type="button" className="btn btn-primary" onClick={() => { close(); onSignIn?.(); }}>Sign in</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="add-recipe-form">
          <h2 className="gg-modal-title">Share a recipe</h2>
          <p className="gg-modal-lede">Tag its ingredients so cooks who have them can find it.</p>

          <fieldset className="ar-section">
            <legend className="ar-legend">The dish</legend>
            <div className="ar-row">
              <div>
                <label className="field-label" htmlFor="ar-name">Name of the dish</label>
                <input id="ar-name" className="field" value={nameOfDish} onChange={(e) => setNameOfDish(e.target.value)} required />
              </div>
              <div>
                <label className="field-label" htmlFor="ar-origin">Cuisine</label>
                <select id="ar-origin" className="field" value={origin} onChange={(e) => setOrigin(e.target.value)} required>
                  <option value="" disabled>Choose a country</option>
                  {countries.map((country) => <option key={country} value={country}>{country}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="ar-desc">Description</label>
              <textarea id="ar-desc" className="field" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What makes it good? Where is it from?" />
            </div>
            <div>
              <label className="field-label" htmlFor="ar-cook">Your name, as cooks will see it</label>
              <input id="ar-cook" className="field" value={nameOfUser} onChange={(e) => setNameOfUser(e.target.value)} required />
            </div>
          </fieldset>

          <fieldset className="ar-section">
            <legend className="ar-legend">Photo and video</legend>
            <p className="ar-hint">Paste links. Uploads are paused on this demo.</p>
            <div className="ar-row">
              <div>
                <label className="field-label" htmlFor="ar-photo">Photo link</label>
                <input id="ar-photo" className="field" type="url" value={photo} onChange={(e) => setPhoto(e.target.value)} placeholder="https://" />
              </div>
              <div>
                <label className="field-label" htmlFor="ar-video">Video link (YouTube)</label>
                <input id="ar-video" className="field" type="url" value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://" />
              </div>
            </div>
          </fieldset>

          <fieldset className="ar-section">
            <legend className="ar-legend">
              Ingredients
              {selectedIngredients.length > 0 && <span className="ar-count">{selectedIngredients.length} picked</span>}
            </legend>
            <label className="search-field">
              <span className="visually-hidden">Search ingredients</span>
              <Icon name="search" />
              <input className="field" type="search" placeholder="Search ingredients" onChange={(e) => debouncedSearch(e.target.value)} />
            </label>
            <div className="ar-ingredients">
              {filteredIngredients.map((ingredient) => {
                const on = selectedIngredients.includes(ingredient.name);
                return (
                  <label key={ingredient.id} className={`ar-ingredient${on ? ' is-on' : ''}`}>
                    <input type="checkbox" className="visually-hidden" checked={on} onChange={() => handleIngredientChange(ingredient.name)} />
                    {on && <Icon name="check" size={14} />}
                    {ingredient.name}
                  </label>
                );
              })}
            </div>
            {showNewIngredientForm ? (
              <div ref={newIngredientFormRef} className="ar-new-ingredient">
                <div className="ar-row">
                  <div>
                    <label className="field-label" htmlFor="ar-new-name">New ingredient</label>
                    <input id="ar-new-name" className="field" value={newIngredientName} onChange={(e) => setNewIngredientName(e.target.value)} />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="ar-new-img">Image link</label>
                    <input id="ar-new-img" className="field" type="url" value={newIngredientImageURL} onChange={(e) => setNewIngredientImageURL(e.target.value)} placeholder="https://" />
                  </div>
                </div>
                {ingredientError && <p className="form-error" role="alert">{ingredientError}</p>}
                <div className="add-recipe-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setShowNewIngredientForm(false)}>Cancel</button>
                  <button type="button" className="btn btn-dark" onClick={addNewIngredient}>Add ingredient</button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn btn-ghost ar-inline" onClick={() => setShowNewIngredientForm(true)}>
                <Icon name="plus" size={16} /> Missing one? Add a new ingredient
              </button>
            )}
          </fieldset>

          <fieldset className="ar-section">
            <legend className="ar-legend">Method</legend>
            <div>
              <label className="field-label" htmlFor="ar-measure">Measurements</label>
              <textarea id="ar-measure" className="field" rows={4} value={recipe} onChange={(e) => setRecipe(e.target.value)} placeholder={'2 cups rice\n1 tbsp butter'} />
            </div>
            <ol className="ar-steps">
              {recipeSteps.map((step, index) => (
                <li key={index} className="ar-step">
                  <label className="visually-hidden" htmlFor={`ar-step-${index}`}>Step {index + 1}</label>
                  <textarea
                    id={`ar-step-${index}`}
                    className="field"
                    rows={2}
                    placeholder={`Step ${index + 1}`}
                    value={step.value}
                    onChange={(e) => handleStepChange(e.target.value, index)}
                  />
                  {recipeSteps.length > 1 && (
                    <button type="button" className="icon-btn" onClick={() => removeStep(index)} aria-label={`Remove step ${index + 1}`}>
                      <Icon name="trash" size={18} />
                    </button>
                  )}
                </li>
              ))}
            </ol>
            <button type="button" className="btn btn-ghost ar-inline" onClick={addStep}>
              <Icon name="plus" size={16} /> Add a step
            </button>
          </fieldset>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="add-recipe-actions add-recipe-footer">
            <button type="button" className="btn btn-ghost" onClick={close}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={isLoading}>
              {isLoading ? 'Sharing…' : 'Share recipe'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default AddRecipeModal;