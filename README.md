# Gourmet Gamble

**Parlay your ingredients. Stake your meals.** Pick what's already in your kitchen, and Gourmet Gamble ranks the recipes that use the most of it.

Live: [gourmetgamble0.vercel.app](https://gourmetgamble0.vercel.app)

![Home: three ingredients picked, the slip counting the recipes that use them](docs/screenshots/home.webp)

## What it does

- **Ingredient match.** Tap the ingredients you have. Your picks collect on a slip, and recipes re-rank live: the ones that use all of them first, then the closest matches. Missing an ingredient? Signed-in cooks can add it, with a photo.
- **Recipe book.** Browse every recipe by cuisine, search by dish or ingredient, open the recipe of the day, or try your luck on a random one.
- **Dish pages.** Photo or video, ingredients, a measurements checklist and steps you can tick off as you cook, star ratings, saving to favourites, and similar dishes to cook next.
- **Community feed.** Post, like and comment, reply to comments and like them, edit or delete your own posts, and follow other cooks. Comments stay folded until you open them.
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

## Sample content

The community and the newer recipes are sample content written for the demo, so the site has something to explore. The 24 cooks who posted them (Marisol Dizon, Bea Castillo, Tomás Herrera and the rest) are invented, and so are their posts, comments, likes and follows. The recipes are real, cookable dishes. The recipes and posts from 2024 are the original team's; some of those recipes were credited to celebrities, and the site shows them under invented names instead.

## Photo credits

The ingredient photos and the recipe photos kept in the repo are openly licensed, mostly from Wikimedia Commons: stand-ins for pictures whose links were dead or very slow, and the photos of the sample recipes and ingredients. See [src/assets/CREDITS.md](src/assets/CREDITS.md). Every other photo comes from the app's own data.
