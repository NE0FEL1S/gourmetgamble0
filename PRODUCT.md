# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Home cooks who have some ingredients on hand and want to know what they can make with them. They browse on a laptop or a phone, often in or near the kitchen, and come back to save favourites, post their own recipes and see what other cooks are sharing.

The app is also a portfolio piece (a 2024 team project reworked by Arbien Armenion). Recruiters and clients judge it the way a cook would use it, so it is designed as a real, finished product first.

## Product Purpose

Gourmet Gamble turns "what's in my kitchen?" into "what can I cook tonight?". Success is a visitor picking a few ingredients and landing on a recipe they want to make within a minute, then exploring, saving or sharing more.

## Positioning

Ingredient-first: you "parlay" the ingredients you have into matching recipes instead of searching by dish name. Recipes come from a shared community, with a light social layer (posts, comments, likes, follows) around them.

## Operating Context

- Home: pick ingredients from a scrollable ingredient list, see matching recipes; a featured-recipe slideshow.
- Recipes: browse every recipe grouped by cuisine/origin, plus a Recipe of the Day; open a dish for ingredients, steps, video and similar dishes; favourite it.
- Community: a feed of posts with likes and comments; filters for all posts, my posts and my interactions.
- Profile: own recipes, favourites, followers and following, upload a recipe; other cooks' profiles at /profile/:userId.
- Modals: sign in / sign up (email and Google), reset password, add recipe, about us, contact us, privacy policy.

## Capabilities and Constraints

- React 18 (Create React App), React Router 6, react-modal, react-responsive-carousel; Firebase Firestore and Auth on the existing `gourmetgamble-1` project (Spark plan).
- The database, its data and its rules stay unchanged. Firebase Storage is off, so images are links (or bundled replacements in src/assets/recipes).
- Many recipe and ingredient photos are hot-linked from other sites and can break; the image fallback must keep working.
- Same features as today; layout and page flow may change.
- Deployed on Vercel.

## Brand Commitments

- Name: Gourmet Gamble ("Parlay Cafe" on the badge).
- Logo: src/logo.png, a round badge of a chef on a casino chip. It sits at the top-left of the nav bar.
- Colours carried forward as identity: dark green #143501 and orange #ffa62f.
- Voice: clean food-magazine writing, with the gamble idea ("parlay your ingredients, stake your meals") kept as a light, playful accent in headlines, not a running theme.

## Evidence on Hand

- Recipes, ingredients, posts and users live in Firestore; recipe photos are mostly external links.
- Team: Khent, Elaisha, Arbien, Keith (member photos in src/MemberPhotos).
- No testimonials, ratings, user counts or press exist; do not invent them.

## Product Principles

1. Ingredients first: the fastest path is from "what I have" to "what I can make".
2. Food is the hero: photos and dish names carry the page; interface stays quiet around them.
3. Every page should feel finished, including empty, signed-out and broken-image states.
4. Playful name, serious craft: the gamble wordplay is seasoning, not the meal.

## Accessibility & Inclusion

Keyboard focus, readable contrast on the green/orange palette, and phone layouts down to 390px wide.
