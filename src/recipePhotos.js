// The photo to show for a recipe.
//
// Most recipes use the photo link saved with them in the database. A few of
// those links point at images that were taken down, so those recipes get a
// replacement photo kept in the repo instead (the database is left as is).
// Credits for the replacements are in src/assets/recipes/CREDITS.md.
import { dishPlaceholder } from './imageFallback';
import blackPudding from './assets/recipes/black-pudding.webp';
import cheesyGreenChiliRice from './assets/recipes/cheesy-green-chili-rice.webp';
import greenChilePosole from './assets/recipes/green-chile-posole.webp';
import pineappleBeefStirFry from './assets/recipes/pineapple-beef-stir-fry.webp';
import redWineBraisedBeef from './assets/recipes/red-wine-braised-beef.webp';
import shrimpScallopStirFry from './assets/recipes/shrimp-scallop-stir-fry.webp';

// keyed by dish name in lower case, with anything but letters and digits removed
const key = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');

const REPLACEMENTS = {
  [key('Green Chile Posole')]: greenChilePosole,
  [key('Cheesy Green Chili Rice')]: cheesyGreenChiliRice,
  [key('Pineapple Beef Stir Fry')]: pineappleBeefStirFry,
  [key('Shrimp and Scallop Stir Fry')]: shrimpScallopStirFry,
  [key('Red Wine Braised Beef')]: redWineBraisedBeef,
  [key('Black Pudding')]: blackPudding,
};

// who took each replacement photo; shown under the photo on the dish page
const CREDITS = {
  [key('Green Chile Posole')]: { author: 'Arnold Gatilao', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Pozole_Verde._(15980033808).jpg' },
  [key('Black Pudding')]: { author: 'erik forsberg', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Black_pudding_(383613761).jpg' },
  [key('Shrimp and Scallop Stir Fry')]: { author: 'ProjectManhattan', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Stir_fried_prawns_and_scallops.jpg' },
  [key('Red Wine Braised Beef')]: { author: 'ZhengZhou', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Boeuf_Bourguignon_2022.jpg' },
  [key('Pineapple Beef Stir Fry')]: { author: 'a Pexels photographer', license: 'Pexels License', source: 'https://www.pexels.com/photo/37743272/' },
  [key('Cheesy Green Chili Rice')]: { author: 'Helen Brudna', license: 'Pexels License', source: 'https://www.pexels.com/photo/32125954/' },
};

export function photoCredit(recipe) {
  return recipe ? CREDITS[key(recipe.nameOfDish)] || null : null;
}

export default function recipePhoto(recipe) {
  if (!recipe) return dishPlaceholder;
  return REPLACEMENTS[key(recipe.nameOfDish)] || recipe.photo || dishPlaceholder;
}
