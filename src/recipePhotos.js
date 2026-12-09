// The photo to show for a recipe.
//
// Most recipes use the photo link saved with them in the database. Some get a
// photo kept in the repo instead: the six whose saved links were taken down,
// and the sample recipes added for the demo. Each file in assets/recipes is
// named after its dish ("Tortilla Española" -> tortilla-espanola.webp), and
// credits.json says who took it (also listed in src/assets/CREDITS.md).
// require.context is webpack's, so App.test.js mocks this module.
import { dishPlaceholder } from './imageFallback';
import CREDITS_BY_FILE from './assets/recipes/credits.json';

// a dish name in lower case, accents dropped, letters and digits only
// (Turkish \u0131 has no accent to drop, so "Mercimek \u00c7orbas\u0131" needs it spelled out)
const key = (name) => String(name || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0131/g, 'i')
  .toLowerCase().replace(/[^a-z0-9]/g, '');

// "Lumpiang Shanghai" is saved as lumpia-shanghai.webp, so a few dish names
// differ from their file names
const FILE_FOR = {
  [key('Shrimp and Scallop Stir Fry')]: 'shrimpscallopstirfry',
  [key('Lumpiang Shanghai')]: 'lumpiashanghai',
};

const files = require.context('./assets/recipes', false, /\.webp$/);
const BUNDLED = Object.fromEntries(files.keys().map((path) => [key(path.replace(/^\.\/|\.webp$/g, '')), files(path)]));
const CREDITS = Object.fromEntries(Object.entries(CREDITS_BY_FILE).map(([file, credit]) => [key(file), credit]));

const fileKey = (recipe) => {
  const k = key(recipe?.nameOfDish);
  return FILE_FOR[k] || k;
};

export function photoCredit(recipe) {
  return recipe ? CREDITS[fileKey(recipe)] || null : null;
}

export default function recipePhoto(recipe) {
  if (!recipe) return dishPlaceholder;
  return BUNDLED[fileKey(recipe)] || recipe.photo || dishPlaceholder;
}
