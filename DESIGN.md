---
name: Gourmet Gamble
description: An ingredient-first recipe app. Pick what you have, and a live slip counts the recipes you can make.
colors:
  green-900: "#143501"
  green-800: "#1f4a08"
  green-700: "#35601a"
  green-300: "#9fbf86"
  green-mist: "#d9e6cd"
  peach: "#f6d8b0"
  butter: "#f9ec8d"
  lemon: "#fcff6d"
  paper: "#fffdf5"
  butter-50: "#fffaea"
  butter-100: "#fdf1c4"
  butter-200: "#f3e2a2"
  butter-300: "#e0c67c"
  apricot: "#f8d39b"
  apricot-600: "#f2bd73"
  lime-1: "#8ff884"
  lime-2: "#c6f8c0"
  orange: "#ffa62f"
  orange-600: "#f39200"
  orange-ink: "#a35a00"
  ink: "#1c1d17"
  ink-mid: "#3f4636"
  ink-soft: "#545a4c"
  white: "#ffffff"
  danger: "#b3261e"
  danger-50: "#fdecea"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Inter, system-ui, sans-serif"
    fontSize: "clamp(40px, 5.4vw, 64px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.025em"
  numeral:
    fontFamily: "Bricolage Grotesque, Inter, system-ui, sans-serif"
    fontSize: "64px"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Bricolage Grotesque, Inter, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Bricolage Grotesque, Inter, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  lede:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1
  caption:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  pill: "999px"
spacing:
  gutter: "clamp(16px, 2.6vw, 40px)"
  page-top: "40px"
  page-bottom: "96px"
  card: "20px"
  stack: "16px"
  grid-row: "24px"
  grid-col: "20px"
components:
  button-primary:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.green-900}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.orange-600}"
  button-dark:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-dark-hover:
    backgroundColor: "{colors.green-800}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.green-900}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.green-900}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "44px"
  carousel-arrow:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.pill}"
    size: "40px"
  field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
    height: "48px"
  search-field:
    backgroundColor: "{colors.lime-1}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.pill}"
    padding: "12px 16px 12px 46px"
    height: "48px"
  chip:
    backgroundColor: "{colors.butter-100}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "28px"
  chip-full:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.white}"
  cuisine-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  cuisine-chip-selected:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.lemon}"
  ingredient-tile:
    backgroundColor: "{colors.apricot}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.lg}"
  ingredient-tile-hover:
    backgroundColor: "{colors.apricot-600}"
  ingredient-tile-selected:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.lemon}"
  recipe-tile:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.lg}"
    padding: "8px 8px 14px"
  photo-frame:
    backgroundColor: "{colors.butter-100}"
    rounded: "{rounded.md}"
  slip:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.green-mist}"
    rounded: "{rounded.lg}"
    padding: "24px"
  slip-bar:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "10px 10px 10px 18px"
  green-panel:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.green-mist}"
    rounded: "{rounded.lg}"
  card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
  comment-bubble:
    backgroundColor: "{colors.butter-100}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "8px 14px 9px"
  nav-bar:
    backgroundColor: "{colors.butter}"
    textColor: "{colors.green-900}"
    height: "72px"
  footer:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.green-mist}"
  feed-tabs:
    backgroundColor: "transparent"
    textColor: "{colors.ink-mid}"
    typography: "{typography.label}"
    padding: "12px 14px"
  feed-tabs-active:
    textColor: "{colors.green-900}"
  modal:
    backgroundColor: "{colors.butter}"
    rounded: "{rounded.lg}"
    padding: "32px"
    width: "560px"
---

# Design System: Gourmet Gamble

## Overview

**Creative North Star: "The Sunlit Parlay"**

The 2024 Gourmet Gamble identity, rebuilt with care: a warm peach-to-lemon ground, lightly scattered with green vegetable line doodles, with cream paper cards resting on it. Deep green does the talking (headings, the brand, the footer) and forms the dark "ticket" panels that hold what matters most: the Parlay Slip that counts your recipes, the Recipe of the Day, a picked ingredient, a cook's profile card. On those green panels the headings turn lemon. Orange is for pressing things. The betting idea lives in the slip and a few words of copy; everything else is a friendly, sunny kitchen magazine.

Density is relaxed on desktop and tight but legible on phones down to 390px. The page runs edge to edge (no centred column): the sun ground fills the window, content sits inside a fluid 16 to 40px gutter. Ingredients and best matches scroll sideways in rails; on phones the slip's total rides along the bottom of the screen in a floating green pill, and every modal becomes a bottom sheet. Motion is short and eased out, and it serves one promise above all: when the chosen ingredients change, the results re-rank in place and the grid never jumps.

Food is the hero. Photos sit in a fixed frame with 12px corners on a butter well; a missing photo falls back to a placeholder plate, never a broken icon. Stand-in stock photos carry visible credits.

**Key Characteristics:**
- A sun ground (peach #f6d8b0 → butter #f9ec8d → lemon #fcff6d, left to right, fixed to the window) under a faint green doodle pattern.
- Cream paper cards (#fffdf5) with a warm brown shadow; deep-green (#143501) ticket panels with lemon headings.
- Orange (#ffa62f) only where you act or where you are.
- Bricolage Grotesque for headings, dish names and counts; Inter for everything you operate.
- One photo frame, one pill control shape, one 24-grid line-icon set at 1.75 stroke.

## Colors

A sunny, food-warm palette: a three-stop yellow ground, cream paper, a butter ladder for the quiet work, deep green for words and ticket panels, lemon on green, and orange for actions.

### Primary
- **Parlay Green** (green-900): the brand ink and the ticket panels. All headings and dish names on the ground and on paper; the slip, the phone slip bar, the Recipe of the Day showcase, the closing share band, the profile card, the signed-out composer, a picked ingredient tile, a selected cuisine chip, numbered method steps, the footer and the splash screen.
- **Forest Hover** (green-800): hover on green buttons; the photo well and skeletons inside green panels.
- **Herb** (green-700): secondary green on paper (stars, like hearts, cuisine counts, nicknames, measurement subheads, a ticked measurement, field hover border).
- **Lichen** (green-300): muted text on green (partial-match line, showcase meta, footer credit, selected cuisine count), the ring around a profile avatar on green, and a finished method step.
- **Green Mist** (green-mist): body text on green panels and links in the footer.

### Secondary
- **Stake Orange** (orange): primary buttons (Sign in, See the N recipes, Save to favourites), carousel arrows, the current-page underline in the nav, the active feed-tab underline, the "Browse all recipes" underline, and the focus ring on green. Text on orange is Parlay Green, never white.
- **Hot Orange** (orange-600): primary button and arrow hover; the heart icon in its liked state.
- **Burnt Orange** (orange-ink): the "Like" label once liked, where orange text has to stay readable on paper.

### Tertiary: the sun
- **Peach**, **Butter** and **Lemon** (peach, butter, lemon): the three stops of the sun ground (0%, 58%, 100%). The ground is painted on the page, the sticky nav and the sticky Recipes toolbar, all fixed to the window so they read as one continuous surface; modal shells run the same gradient reversed (lemon at left). Lemon is also the heading colour on green panels, the selected cuisine chip's text, the picked ingredient's name and corner mark, and the Recipe of the Day tag.
- **Apricot** and **Apricot Deep** (apricot, apricot-600): ingredient tiles at rest and on hover.
- **Lime** (lime-1 to lime-2): the 2024 search bar, a pill that fades from lime to pale lime. Search fields only.

### Neutral
- **Paper** (paper): cards (recipe tiles, posts, sidebar sections, the composer, people), the dish page body, the active media-toggle segment, the secondary button, the modal close button.
- **Butter 50** (butter-50): quiet panels on paper (ingredient pills on the dish page, the empty method box, the edit-photo row).
- **Butter 100** (butter-100): photo and avatar wells, chips at rest, comment bubbles, hover washes on paper, the media-toggle track.
- **Butter 200** (butter-200): hairlines on paper (post action bar, measurement rows, the method thread, sidebar list rules).
- **Butter 300** (butter-300): field borders, the empty-state dashed border, the reply hook, the scrollbar thumb, an unticked measurement circle.
- **Ink** (ink): body text.
- **Moss Ink** (ink-mid): secondary text sitting directly on the sun ground (page ledes, tab labels, counts and notes under titles, modal ledes).
- **Ink Soft** (ink-soft): secondary text on paper (meta, timestamps, hints, bylines).
- **White** (white): fields, text on green buttons, strong text on green panels, the ring around the corner mark.
- **Danger** and **Danger Wash** (danger, danger-50): errors and destructive actions only.

### Named Rules
**The Sun Is The Ground Rule.** The peach-butter-lemon gradient is the ground the whole site stands on: the page, the sticky nav, the sticky Recipes toolbar and modal shells. It is never used to fill a card, a button or a panel. Content sits on paper or on green, not on the sun.

**The Lemon On Green Rule.** On a green panel, headings, counts and the selected state are lemon; body text is Green Mist; strong text is white. Lemon is never used as text on the sun ground or on paper.

**The Orange Is An Action Rule.** Orange appears only on primary actions, carousel arrows, the current-page and current-tab mark, the focus ring on green, and the liked state. It is never a section background, never decoration, and never body text on paper.

## Typography

**Display Font:** Bricolage Grotesque (with Inter, system-ui), loaded at weights 600, 700 and 800
**Body Font:** Inter (with system-ui, -apple-system, Segoe UI), loaded at weights 400 to 700

**Character:** Bricolage's tight, slightly quirky grotesque at weight 800 gives headlines and counts a confident, magazine-cover voice; Inter keeps every control, list and paragraph plain and readable.

### Hierarchy
- **Display** (800, clamp(40px, 5.4vw, 64px), line-height 1, -0.025em): page titles ("What's in your kitchen tonight?", "Recipes", "Community"). The showcase and dish titles use the same voice at clamp(32px, 3.2vw, 52px) and clamp(32px, 3.6vw, 48px); profile names at clamp(34px, 4.6vw, 56px); the share band title at clamp(30px, 3.6vw, 48px).
- **Numeral** (800, 64px, line-height 0.95, -0.03em, tabular figures): the slip's live recipe count, in lemon; 56px under 860px. Profile stats, showcase facts and the phone slip bar use the display face at 20px.
- **Headline** (800, 26px, line-height 1.08): section titles ("Best matches", "Ingredients", "Method"), the slip title. Modal titles at 30px; "Featured dishes", composer and empty-state titles at 22px; sidebar titles at 20px.
- **Title** (600, 20px, line-height 1.15): recipe names on tiles; 18px in the results rail, 17px on phones and in the similar-dishes row.
- **Lede** (400, 18px, max 60ch, Moss Ink): the line under a page title.
- **Body** (400, 16px, line-height 1.5): running text. Long reading (method steps at 16.5px, post text at 17px, dish description) opens to line-height 1.6 to 1.7 and caps at 68 to 75ch.
- **Label** (600, 15px): buttons, tabs, ingredient names, post actions. Nav links are 16px (500 at rest, 700 when current); field labels 14px 600; chips 13px 600; measurement subheads 13px 700 uppercase at 0.06em.
- **Caption** (500, 13px): timestamps, photo credits, footer credit.

### Named Rules
**The Two Voices Rule.** Bricolage names things (pages, sections, dishes, people) and counts things; Inter operates things. A button, field or tab is never set in the display face.

**The Count Is A Headline Rule.** A number the cook is waiting for (the slip count, profile stats, showcase facts) is set in the display face with tabular figures so it never shifts width as it changes.

## Layout

The page runs edge to edge: content fills the window inside a fluid gutter of clamp(16px, 2.6vw, 40px). The nav is 72px and sticky. Pages open 40px below it and end with 96px of space before the footer. Page titles sit straight on the doodled sun ground; there is no opener band.

**Home.** The first screen is split in thirds: the picker takes two, the side column takes one, 48px apart (32px at 1024px). The picker holds the title, the lime search, then a sideways rail of ingredient tiles; under it the Best Matches rail. On desktop the recipe photos grow with the window (3:2 up to nearly square), so the cards end 24px above its bottom edge on a typical laptop. The side column holds the slip, then the Featured Dishes slideshow, whose photo stretches so both columns end on the same line. At 860px the columns stack, the slip and the slideshow sit side by side, and the floating slip bar appears. Under 600px the rails run to the screen edges for swiping (112px ingredients, 200px matches), their arrows hide, and the side column stacks again. The page closes on a green share band (copy beside the 2024 platter photo), inset by the gutter.

**The 8-16-24 Rule.** On Home, 8px separates things inside one group (title and lede, a card's photo and its edge), 16px separates neighbours (cards in a rail, a heading and its row, the search and the ingredients), and 24px separates sections (the nav and the title, the ingredients and the recipes, the slip and Featured Dishes). Only the gutter between the two columns is wider, at 48px.

**Rails.** Each rail scrolls sideways without a scrollbar and shows whole cards only, so both rows end flush with the search bar: 6 ingredients and 4 recipes in a typical laptop column, 7 and 5 from 1120px of column width, 5 and 3 under 820px, 4 and 3 under 680px. 44px orange arrows centre on its ends and turn a full set at a time, always landing with a card flush to the edge. On phones the cards keep a fixed width, the next one peeks in, and the edge fades over 40px.

**Recipes.** The first screen fills the window above a 78px sticky toolbar: title and lede, then the showcase (photo 1.2fr, copy 1fr, 400 to 640px tall). The toolbar holds the cuisine chips (scrolling sideways, fading at the end) and a 360px search, on the sun ground. Below it, the recipe book grid auto-fills at a 220px minimum with 24px row and 20px column gaps, two columns under 600px. At 860px the showcase stacks; at 760px the toolbar stacks with search on top.

**Community.** A fluid feed beside a 340px sticky sidebar, 56px apart, stacking at 980px.

**Dish.** A 1080px modal: photo and summary (1.1fr / 1fr, 40px apart, 32px padding) on the sun, then a paper body (40px padding, 48px between blocks): the ingredient pills, then measurements (260 to 380px) beside the method, 56px apart; then four similar dishes. Everything stacks at 860px, ingredients drop to two columns.

**The No-Jump Rule.** When the chosen ingredients change, matching recipes re-rank in place: each card animates from its old position to its new one (520ms, the ease-out curve), and new cards fade up over 420ms. The results rail does not scroll-snap, so it never snaps back to a card that has moved. Layout never jumps.

## Elevation & Depth

Lifted paper on a sunny table. Cards rest on the ground with a soft, warm brown shadow, so the sun reads as a surface and the cards as things placed on it. Green panels carry a deeper, longer shadow. Floating things (modals, menus, the phone slip bar) carry the deepest. Hairlines on paper are butter, not grey.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 1px 2px rgba(92,64,8,0.08), 0 8px 22px -10px rgba(92,64,8,0.28)`): every paper card and ingredient tile at rest. A hovered recipe card rises 3px to `0 1px 2px rgba(92,64,8,0.08), 0 16px 30px -12px rgba(92,64,8,0.38)`.
- **Panel** (`box-shadow: 0 2px 4px rgba(92,64,8,0.12), 0 28px 56px -28px rgba(20,53,1,0.7)`): green panels (the showcase, the share band, the profile card); the slideshow uses a 24px version.
- **Lift** (`box-shadow: 0 1px 2px rgba(20,53,1,0.06), 0 4px 14px rgba(20,53,1,0.06)`): the active media-toggle segment, the modal close button.
- **Float** (`box-shadow: 0 18px 44px -12px rgba(20,53,1,0.28)`): modals, the owner menu, the phone slip bar.
- **Nav edge** (`border-bottom: 2px solid rgba(255,255,255,0.85); box-shadow: 0 8px 20px -14px rgba(92,64,8,0.55)`): the sticky nav over scrolling content; the Recipes toolbar shares the white edge.
- **Focus ring** (`box-shadow: 0 0 0 3px #fff, 0 0 0 5px #143501`): every focusable element. On green panels and the footer: `0 0 0 2px #143501, 0 0 0 4px #ffa62f`.

### Named Rules
**The Warm Shadow Rule.** Shadows on the sun are brown (rgba(92,64,8,...)), never grey or black, so they read as shade on a yellow table. Only things over a dark overlay or over green use green-tinted shadows.

## Shapes

Gently rounded throughout. Cards, tiles, panels and modals use 18px; photos, fields and menus 12px; small inline pieces (nav link hovers, form notes, post actions) 8px. Every control you press or toggle is a full pill: buttons, chips, cuisine chips, the search bar, comment fields, the media toggle, the phone slip bar; carousel arrows, avatars, ingredient photos on the dish page, step numbers and the brand badge are circles. Borders are 1.5px; dashed borders mark only things still to be filled (empty states, the "add an ingredient" tile, the slip's leg separators).

On phones, modals become bottom sheets with 18px top corners only.

**The One Frame Rule.** Every recipe photo sits in a frame with 12px corners on a Butter 100 well: 4:3 in grids, 3:2 or taller in the results rail, fluid in the slideshow, 18px corners on the dish page. On hover the photo scales to 1.035 over 600ms; the frame never moves.

**The Pill Is A Control Rule.** If it is pill-shaped, it does something. The one exception is the read-only ingredient pills on the dish page, which mirror the picker's chips.

## Components

### Buttons
Tactile, confident pills that press down 1px on click.
- **Shape:** full pill (999px), 44px tall; 52px for large actions (the slip, the showcase), 34px for small follow and comment buttons.
- **Primary:** Stake Orange with Parlay Green text, 600 weight, 20px side padding; hover deepens to Hot Orange. One primary per view region.
- **Dark:** Parlay Green with white text; confident non-primary actions such as Follow. On the profile card it inverts to lemon with green text.
- **Secondary:** paper with a Butter 300 1.5px border that turns Parlay Green on hover. On green it becomes transparent with a translucent white border.
- **Ghost:** no fill, 12px padding, a translucent white wash on hover. Icon buttons are 40px circles with a faint green wash.
- **Carousel arrows:** 40px orange circles (44px on rails, 36px beside the slideshow) with a 2.5 stroke chevron and a warm shadow; they grow to 1.06 on hover and vanish when there is nothing more to scroll.
- **Disabled:** 50% opacity, no press.

### Chips
- **Style:** 28px Butter 100 pills with 13px 600 Parlay Green text. A full-match chip turns solid green with white text. Over a photo, a match chip is paper with a small shadow.
- **Cuisine chips:** 40px paper pills with a faint green border and a small Herb count; hover darkens the border to green; selected turns solid green with lemon text and a Lichen count.

### Cards / Containers
- **Recipe card:** a paper card (18px corners, 8px padding, 14px at the bottom) holding the photo frame, then the dish name in the display face and one meta line in Ink Soft. The dish is named once.
- **Paper cards:** posts, the composer, sidebar sections and people: paper, 18px corners (12px for people), 20px padding, the Card shadow.
- **Green panels:** the showcase, the share band, the profile card and the signed-out composer: Parlay Green, 18px corners, lemon headings, Green Mist text, focus rings in orange.
- **Empty states:** 48px by 24px padding, a 1.5px dashed Butter 300 border, 18px corners, translucent paper fill, centred Ink Soft text under a 22px heading, always with a way forward.
- **Skeletons:** a Butter 100 to Butter 50 shimmer at the shape of the content they replace (Forest Hover, still, inside green panels).

### Inputs / Fields
- **Style:** white, 1.5px Butter 300 border, 12px corners, 48px tall, 16px text.
- **Search:** the 2024 lime bar: a full pill fading from Lime to pale lime, borderless, with a faint inset shadow, a leading 20px search icon and green placeholder text.
- **Focus:** the border turns Parlay Green and the focus ring appears. Hover turns the border Herb.
- **Error:** a Danger Wash note with Danger text, 8px corners; neutral notes use Butter 100.

### Navigation
- **Style:** a 72px sticky bar on the sun ground, with a 2px white bottom edge and a warm shadow. The logo badge (48px circle in a 2px green ring, tilts -12deg on hover) and the Bricolage wordmark sit at the left; Home, Recipes and Community sit at the right in Parlay Green 16px, followed by an orange Sign in pill or the cook's 44px avatar in a green ring.
- **States:** hover is a translucent white wash; the current page is 700 weight with a 3px orange underline inset 14px.
- **Mobile:** under 720px the wordmark hides, the badge and avatar shrink to 40px and links tighten to 14px.
- **Footer:** one Parlay Green line: badge and wordmark, credit in Lichen, links in Green Mist that brighten to white.
- **Tabs:** feed and profile tabs sit on a faint green rule; labels are Moss Ink, the active tab is Parlay Green with a 3px orange underline; profile tab counts are paper pills that turn green with lemon figures when active.

### Ingredient Tile
An apricot card sized by its rail (18px corners, Card shadow): a 5:4 photo across the top (square on windows 800px and taller), the name underneath in 15px 600 Parlay Green. Hover deepens to Apricot Deep, lifts 2px and zooms the photo slightly. Picked, the tile turns Parlay Green with its name in lemon and a 3px green frame. The last tile in the rail is a dashed "add an ingredient" tile with a green plus circle.

**The Corner Mark Rule.** Selection always shows in the same top-right corner: a 22px circle with a white ring and a translucent dark fill when off, filled lemon with a green check when on. Never move it, never signal selection by colour alone.

### The Parlay Slip (signature)
A Parlay Green ticket, one third of Home's width, with 18px corners and a perforated top edge (a 6px half-circle cut every 24px). It holds a 26px lemon "Your parlay" title with a ghost Clear, the chosen ingredients as white legs separated by dashed translucent rules, two to a row when there is room (each slides in from the left over 350ms, with a remove button), the live count in lemon display numerals with a white label and a Lichen partial-match line beside it, and one large orange action: "See the N recipes" when something is picked, "Try it with ..." when nothing is.

On phones the slip's total is also carried by the **slip bar**: a floating green pill 12px from the bottom and sides, with the count in display type and a compact orange action.

**The Perforation Rule.** The perforated edge belongs to the slip alone. It is the one ticket detail; no other card is cut, torn or stamped.

### Featured Dishes
Under the slip, one photo at a time (3:2 on phones; on desktop it fills the height the slip leaves, 200px at least) in an 18px frame with the Panel shadow, swiped or advanced by orange arrows. The caption sits on a dark scrim at the bottom: the dish name in 22px lemon display type, the meta line in pale green. Translucent white dots sit in the photo's bottom-right corner; the current one stretches to a 24px lemon pill.

### Recipe of the Day (showcase)
The Recipes page's green panel: a photo on the left with a lemon "Recipe of the day" tag (a pill with a filled star; "Your lucky pick" with a dice after a draw), the dish title in lemon display type, meta in Lichen, a three-line description, facts in display numerals, one row of translucent ingredient pills, then an orange "Open the recipe" and a white-outlined "Try your luck". A lucky draw swaps the panel's content in place.

### Dish Page
The hero (photo or video, title, byline, stars, description, actions, your rating) sits on the reversed sun gradient; the body below is paper. A Photo / Video toggle is a Butter 100 pill track whose active segment is paper with the Lift shadow. Section heads have a 2px Parlay Green rule underneath. Ingredients are pills (Butter 50 with a Butter 200 border, a 42px round photo, the name in green). Measurements are a checklist: a circle that fills Herb with a white check, the quantity bold, the line struck through once ticked. Method steps hang on a Butter 200 thread from 40px green numbered circles; tapping a number marks the step done (Lichen circle, Ink Soft text). Stars are Herb.

### Community Post
A paper card: the author with avatar and time, then the text at 17px, then a stats line ("8 likes", "3 comments"), then Like and Comment sharing the full width between Butter 200 hairlines. Comments stay folded behind the count until opened. Each comment is a Butter 100 bubble (18px corners) with "time · Like · Reply" underneath; replies sit one step in under a Butter 300 elbow. A liked post shows a Hot Orange heart that pops once and a Burnt Orange label.

### Modals
On a 62% deep-green overlay with a 2px blur: 560px wide (720px for About / Contact / Privacy, 760px for Add recipe, 1080px for a dish), 18px corners, 32px padding, on the reversed sun gradient, with a paper close button. They rise 12px and settle over 350ms. Under 600px they become full-width bottom sheets with 92vh max height.

### Avatars
Photo avatars sit on a Butter 100 well. Without a photo, the cook's initials show in the display face on one of five tones picked per cook: green with lemon letters, orange, lime, Apricot Deep, or Herb with paper letters.

### Icons
One authored line set on a 24px grid: round caps and joins, 1.75 stroke, `currentColor`, 20px by default. Filled only for hearts and stars that report a state (a liked post, a rating, a like count, the Recipe of the Day tag).

### Images
Recipe and ingredient photos that fail to load fall back to a "Photo unavailable" plate on a Butter 100 ground; avatars fall back to initials; a broken photo on a community post is hidden so the text carries the post. Stand-in stock photos carry a visible credit (a caption on the dish page and a credits link in the footer).

## Do's and Don'ts

### Do:
- **Do** set every page on the sun ground with the doodles over it, and put content on paper cards or green panels.
- **Do** paint the sticky nav and the Recipes toolbar with the same window-fixed sun gradient, so they read as part of the ground.
- **Do** use lemon for headings, counts and selected states on green, and Green Mist for body text there.
- **Do** keep orange to primary actions, carousel arrows, the current-page and current-tab underline, the focus ring on green, and the liked state; set Parlay Green text on it.
- **Do** give paper cards the warm Card shadow, and green panels the Panel shadow.
- **Do** use the pill (999px) for anything pressable and 12px or 18px corners for anything that holds content.
- **Do** mark a picked ingredient with the top-right corner mark plus the green fill and lemon name.
- **Do** set counts in Bricolage with tabular figures, and animate re-ranks in place (520ms, cubic-bezier(0.16, 1, 0.3, 1)).
- **Do** draw hairlines on paper in Butter 200, and section heads on the dish page with a 2px green rule.
- **Do** draw new icons on the 24px grid at 1.75 stroke with round caps, in `currentColor`.
- **Do** give every empty, signed-out and failed state a heading, one plain sentence and a way forward.

### Don't:
- **Don't** fill cards, buttons or panels with the sun gradient; it is the ground (and the modal shell) only. The lime gradient belongs to search fields alone.
- **Don't** put lemon text on the sun ground or on paper; it disappears.
- **Don't** use orange as a section background, a decorative accent, or body text on paper.
- **Don't** use grey or black shadows on the sun; shade is warm brown.
- **Don't** reuse the slip's perforated edge or other ticket, chip or casino props on other components; the gamble lives in the slip and a few words of copy.
- **Don't** use emoji, icon fonts or a second icon library.
- **Don't** set buttons, fields or tabs in Bricolage Grotesque.
- **Don't** let a broken image show; route it through the fallback.
