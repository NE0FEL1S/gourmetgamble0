// The photo to show for an ingredient.
//
// The picture links saved with the ingredients in the database point at other
// sites; many are dead and many are large files on slow servers. So every
// ingredient gets a small photo kept in the repo instead (the database is left
// as is), and the saved link is only a fallback for an ingredient added later.
// Credits are in src/assets/CREDITS.md.

// every file in assets/ingredients, keyed by its name: "all-purpose-flour.webp"
// (require.context is webpack's, so App.test.js mocks this module)
const files = require.context('./assets/ingredients', false, /\.webp$/);
const BUNDLED = Object.fromEntries(
  files.keys().map((path) => [path.replace(/^\.\//, '').replace(/\.webp$/, ''), files(path)])
);

const slug = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Recipes name their ingredients in their own words, so "Tomatoes" should
// find "tomato" and "Carrot" should find "carrots".
const spellings = (s) => [s, s.replace(/es$/, ''), s.replace(/s$/, ''), `${s}s`];

export default function ingredientPhoto(ingredient) {
  const key = spellings(slug(ingredient?.name)).find((k) => BUNDLED[k]);
  return (key && BUNDLED[key]) || ingredient?.imageURL;
}
