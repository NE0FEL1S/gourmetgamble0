---
version: 1
slug: "src-home-js"
primary_target: "src/Home.js"
related_targets: ["src/Recipes.js","src/DishDetails.js","src/Community.js","src/Profile.js","src/StalkProfile.js","src/App.js"]
---

# Gourmet Gamble app: surface brief

Scope: the whole web app (Home, Recipes, dish details, Community, Profile, other cooks' profiles, and the modals). Visitor mode: Operate. Home cooks pick the ingredients they have and land on a recipe they want to make; they also browse, save, post and follow.

Constraints: same features and routes; Firebase data and rules unchanged; broken external images keep falling back; phones down to 390px; logo badge top-left in the nav; the 2024 identity carried forward: the peach-to-lemon ground with green vegetable doodles, green #143501 and orange #ffa62f.

## Direction contract

THESIS: A clean, modern food magazine where the ingredient picker is the front page. It refuses the category default of a search-bar hero over a recipe card grid: what you have is the headline, and the matches rank under it.

OWN-WORLD: The 2024 sun ground (peach #f6d8b0 to butter #f9ec8d to lemon #fcff6d, fixed to the window) under faint green vegetable doodles; the sticky nav and the Recipes toolbar share it. Content sits on cream paper #fffdf5 cards with warm brown shadows, or on deep-green #143501 ticket panels (the slip, the Recipe of the day showcase, the share band, the profile card) whose headings are lemon. Orange #ffa62f only on primary actions, carousel arrows and the current-page and current-tab mark. Bricolage Grotesque for display headlines, Inter for interface text. Photos sit in one frame with 12px corners on a butter well; ingredients are apricot tiles that turn green with a lemon name when picked, with a fixed-corner selection mark; the lime gradient is for search fields only; butter hairlines divide on paper.

STORY: The cook sees "What's in your kitchen tonight?", taps three ingredients, watches the slip count recipes that use them, and opens a match. From any page they can browse recipes by cuisine, read a dish, favourite it, post to Community and manage their profile.

FIRST VIEWPORT: Home at 1440x900: 72px nav on the sun ground, logo badge and wordmark at left, Home/Recipes/Community at right with an orange underline on the current page, orange Sign in pill. The page splits in thirds. Left two: 64px headline, a one-line lede, the lime ingredient search, then a sideways rail of whole ingredient tiles with orange arrows; under it the Best matches rail of paper recipe cards (3:2 photos with a match chip). Right third: the green slip (chosen ingredients as legs with remove, the live count in lemon, orange "See the N recipes"), then the Featured dishes slideshow, stretched so both columns end on one line.

FORM: The Parlay Slip, candidate 7 of 7 on my ordered list (modern food magazine with a betting slip as its one playful device). seed:dd82d993504c5b8a. Signature move: the slip, a docked ticket that lists chosen ingredients as legs and shows a live recipe count; results re-rank in place as legs change and the grid never jumps. Raises kept: one photo frame everywhere (4:3 in grids, 3:2 in the results rail, fluid in the slideshow); selection as a filled or hollow corner mark; the count visible at every step; a dish is named once per card; re-rank without layout jumps.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
