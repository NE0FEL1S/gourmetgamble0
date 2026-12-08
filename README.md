# Gourmet Gamble

**Parlay your ingredients. Stake your meals.** Pick what's already in your kitchen, and Gourmet Gamble ranks the recipes that use the most of it.

Live: [gourmetgamble0.vercel.app](https://gourmetgamble0.vercel.app)

![Home: three ingredients picked, the slip counting the recipes that use them](docs/screenshots/home.webp)

## What it does

- **Ingredient match.** Tap the ingredients you have. Your picks collect on a slip, and recipes re-rank live: the ones that use all of them first, then the closest matches.
- **Recipe book.** Browse every recipe by cuisine, search by dish or ingredient, and open the recipe of the day.
- **Dish pages.** Photo or video, ingredients, measurements, numbered steps, star ratings, saving to favourites, and similar dishes to cook next.
- **Community feed.** Post, like and comment, edit or delete your own posts, and follow other cooks.
- **Profiles.** Your recipes, saved dishes, followers and following, for you and for any other cook.
- **Accounts.** Email sign-up and sign-in, password reset, and Google sign-in.

| Recipes | Dish details | Community |
| --- | --- | --- |
| ![Recipe book](docs/screenshots/recipes.webp) | ![Dish details](docs/screenshots/dish.webp) | ![Community feed](docs/screenshots/community.webp) |

## Tech stack

- React 18 (Create React App), React Router 6
- Firebase: Cloud Firestore for recipes, posts and profiles, and Firebase Authentication (email and Google)
- react-modal, react-player, date-fns
- Hosted on Vercel

## Run it locally

```bash
npm install
npm start        # http://localhost:3000
npm test         # smoke test
npm run build    # production build
```

The Firebase web config lives in `src/firebaseConfig.js`; no environment variables are needed.

## Team

Built in 2024 as a class project (MSAD / CPE340, Cebu Institute of Technology University).

| | Role |
| --- | --- |
| Khent Lloyd A. Cases | Frontend and backend developer |
| Keith Harvey P. Angel | Web designer and frontend developer |
| Elaisha Mae M. Arias | UI/UX designer |
| Arbien M. Armenion | Tester and data manager |

In 2026, Arbien reworked it for this portfolio version: a full redesign of every page, bug fixes, cleanup, and the Vercel deployment.

## Photo credits

Six recipe photos are free stock images; see [src/assets/recipes/CREDITS.md](src/assets/recipes/CREDITS.md). Every other dish photo was uploaded by the app's users.
