// Who a recipe is credited to, as the site shows it.
//
// In 2024 the team credited most of their test recipes to famous people
// (footballers, racing drivers, celebrity chefs) as a joke. Those names stay
// in the database, but the site shows invented cooks instead, so the page
// never puts a real person's name on a recipe they did not write.
const INVENTED = {
  'Chef Hua': 'Lorna Dimaculangan',
  'Zhou Guanyu': 'Ramon Tolentino',
  'Chef Jet Tila': 'Edgar Manalo',
  'Chef Ming Tsai': 'Cynthia Yap',
  'Ye Tsao': 'Victor Chua',
  'Mohamed Salah': 'Rhea Salvador',
  'Mohammed Salah': 'Rhea Salvador',
  'M. Salah': 'Rhea Salvador',
  'Julia Child': 'Teresita Pangilinan',
  'Kylian Mbappe': 'Jericho Galang',
  'François Massialot': 'Celeste Ocampo',
  'Dominik Szoboszlai': 'Dominic Lacson',
  'Yuki Tsonoda': 'Hazel Rivera',
  'Sergio Perez': 'Ricardo Panganiban',
  'Rick Bayless': 'Noel Abella',
  'Claude Tayag': 'Lourdes Macaraeg',
  'Carlos Sainz': 'Ernesto Valdez',
  'Alex Albon': 'Alexis Buenaventura',
  'Jude Bellingham': 'Judith Samonte',
};

const clean = (name) => String(name || '').trim();

export default function recipeAuthor(recipe) {
  const name = clean(recipe?.nameOfUser);
  return INVENTED[name] || name;
}

// an invented name has no account of its own, so it links to no profile
export const authorHasProfile = (recipe) => Boolean(recipe?.userId) && !INVENTED[clean(recipe?.nameOfUser)];
