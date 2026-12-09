---
version: 1
slug: "src-home-js"
primary_target: "src/Home.js"
related_targets: ["src/Recipes.js","src/DishDetails.js","src/Community.js","src/Profile.js","src/StalkProfile.js","src/App.js"]
---

# Gourmet Gamble app: surface brief

Scope: the whole web app (Home, Recipes, dish details, Community, Profile, other cooks' profiles, and the modals). Visitor mode: Operate. Home cooks pick the ingredients they have and land on a recipe they want to make; they also browse, save, post and follow.

Constraints: same features and routes; Firebase data and rules unchanged; broken external images keep falling back; phones down to 390px; logo badge top-left in the nav; green #143501 and orange #ffa62f carried forward.

## Direction contract

THESIS: A clean, modern food magazine where the ingredient picker is the front page. It refuses the category default of a search-bar hero over a recipe card grid: what you have is the headline, and the matches rank under it.

OWN-WORLD: White ground with deep-green #143501 fields for the nav bar and section openers, sage tint #e6eedc for the slip and selected states, orange #ffa62f only on primary actions and the current-page mark. Bricolage Grotesque for display headlines, Inter for interface text. Photos sit in one fixed 4:3 frame with 12px corners; ingredients sit in bordered tiles with a fixed-corner selection mark; hairline sage rules divide; no gradients on surfaces.

STORY: The cook sees "What's in your kitchen tonight?", taps three ingredients, watches the slip count recipes that use them, and opens a match. From any page they can browse recipes by cuisine, read a dish, favourite it, post to Community and manage their profile.

FIRST VIEWPORT: Home at 1440x900: 72px green nav bar, logo badge and wordmark at left, Home/Recipes/Community at right with an orange underline on the current page, orange Sign in pill. Left two-thirds: small "Parlay your ingredients" kicker, 64px headline, ingredient search, six-column ingredient tile grid. Right 360px: the slip, chosen ingredients as rows with remove, a large live count, orange "See the N recipes" action. Best matches start at the fold in a five-column 4:3 grid.

FORM: The Parlay Slip, candidate 7 of 7 on my ordered list (modern food magazine with a betting slip as its one playful device). seed:dd82d993504c5b8a. Signature move: the slip, a docked ticket that lists chosen ingredients as legs and shows a live recipe count; results re-rank in place as legs change and the grid never jumps. Raises kept: one 4:3 photo frame everywhere; selection as a filled or hollow corner mark; the count visible at every step; a dish is named once per card; re-rank without layout jumps.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
