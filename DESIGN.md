---
name: Gourmet Gamble
description: An ingredient-first recipe app. Pick what you have, and a live slip counts the recipes you can make.
colors:
  green-900: "#143501"
  green-800: "#1f4a08"
  green-700: "#35601a"
  green-300: "#9fbf86"
  green-mist: "#d9e6cd"
  sage-50: "#f6f9f2"
  sage-100: "#eef3e7"
  sage-200: "#e2ebd6"
  sage-300: "#c9d6bb"
  orange: "#ffa62f"
  orange-600: "#f39200"
  orange-50: "#fff4e3"
  ink: "#1c1d17"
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
    fontSize: "72px"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Bricolage Grotesque, Inter, system-ui, sans-serif"
    fontSize: "28px"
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
  gutter: "clamp(16px, 3.4vw, 48px)"
  page-top: "40px"
  page-bottom: "96px"
  band-y: "56px"
  card: "24px"
  stack: "16px"
  grid-row: "32px"
  grid-col: "24px"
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
    backgroundColor: "{colors.white}"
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
  button-ghost-hover:
    backgroundColor: "{colors.sage-100}"
  field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
    height: "48px"
  chip:
    backgroundColor: "{colors.sage-100}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "28px"
  chip-full:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.white}"
  filter-chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  filter-chip-selected:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.white}"
  ingredient-tile:
    backgroundColor: "{colors.white}"
    textColor: "{colors.green-900}"
    padding: "14px"
    height: "124px"
  ingredient-tile-hover:
    backgroundColor: "{colors.sage-50}"
  ingredient-tile-selected:
    backgroundColor: "{colors.sage-200}"
  slip:
    backgroundColor: "{colors.sage-200}"
    textColor: "{colors.green-900}"
    rounded: "{rounded.lg}"
    padding: "24px"
    width: "360px"
  slip-bar:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "10px 10px 10px 18px"
  photo-frame:
    backgroundColor: "{colors.sage-100}"
    rounded: "{rounded.md}"
  nav-bar:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.green-mist}"
    height: "72px"
  feed-tabs:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    padding: "12px 14px"
  feed-tabs-active:
    textColor: "{colors.green-900}"
  page-band:
    backgroundColor: "{colors.green-900}"
    textColor: "{colors.green-mist}"
    padding: "56px 48px 52px"
  modal:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.lg}"
    padding: "32px"
    width: "560px"
---

# Design System: Gourmet Gamble

## Overview

**Creative North Star: "The Parlay Slip"**

A clean, modern food magazine where the ingredient picker is the front page. White pages carry the food; deep-green fields frame them (the nav bar, each page's opener band, the footer); a pale sage ticket docked beside the picker lists the ingredients you have chosen as "legs" and shows, in big display numerals, how many recipes use them. The betting idea lives in that one device and in a few words of copy. Everything else is quiet magazine craft: one photo frame, one icon set, one pill shape for every control.

Density is relaxed on desktop (a 1344px page with 48px gutters, 32px between grid rows) and tight but legible on phones down to 390px, where the ingredient grid drops to three columns, recipe grids to two, the slip's total rides along the bottom of the screen in a floating green pill, and every modal becomes a bottom sheet. Motion is short and eased out, and it serves one promise above all: when the chosen ingredients change, the results re-rank in place and the grid never jumps.

Food is the hero. Photos sit in a fixed 4:3 frame with 12px corners; a missing photo falls back to a sage plate, never a broken icon. Stand-in stock photos carry visible credits.

**Key Characteristics:**
- White ground, deep-green (#143501) fields, sage tints for selection, orange (#ffa62f) only where you act or where you are.
- Bricolage Grotesque for headings, dish names and counts; Inter for everything you operate.
- One 4:3 photo frame, one pill control shape, one 24-grid line-icon set at 1.75 stroke.
- The slip: a perforated sage ticket with a live count, mirrored on phones by a floating green bar.
- Flat at rest; shadows only on things that float.

## Colors

A two-colour brand (deep green and orange) set on white, with a sage ladder that does the quiet work of selection, panels and rules.

### Primary
- **Parlay Green** (green-900): the brand field. Nav bar, page openers on Recipes, Community and Profile, the footer, the phone slip bar, all headings and dish names on white, selected filter chips, numbered method steps, the selected ingredient's corner mark.
- **Forest Hover** (green-800): hover on green buttons and green fields; the Recipe of the Day panel body; skeletons that sit on a green band.
- **Herb** (green-700): secondary green text on white (stars, counts, nicknames, field hover border, the slip's partial-match line).
- **Lichen** (green-300): muted text on green fields (footer tagline and credit, feature meta) and the ring around avatars on green.
- **Green Mist** (green-mist): body and link text on green fields (nav links at rest, page-band lede, footer links, feature description).

### Secondary
- **Stake Orange** (orange): primary buttons (Sign in, See the N recipes, Open the recipe), the current-page underline in the nav, the active feed-tab underline, and the focus ring on green fields. Text on orange is Parlay Green, never white.
- **Hot Orange** (orange-600): primary button hover; the heart icon in its liked state.
- **Cream Orange** (orange-50): the liked post-action pill background.

### Neutral
- **White** (white): the page ground, cards, fields, modals.
- **Sage 50** (sage-50): quiet panels (dish ingredients box, comments, similar dishes, edit-photo row).
- **Sage 100** (sage-100): hover wash on ghost and icon buttons, chips at rest, image wells and photo fallbacks, the closing share band.
- **Sage 200** (sage-200): the slip, selected ingredient tiles, the signed-out composer, and every hairline divider between sections.
- **Sage 300** (sage-300): borders on fields, tiles, secondary buttons and filter chips; empty-state dashed border; the hollow selection mark.
- **Ink** (ink): body text on white.
- **Ink Soft** (ink-soft): secondary text on white (ledes, meta, timestamps, hints), 6.9:1 on white.
- **Danger** and **Danger Wash** (danger, danger-50): errors and destructive actions only.

### Named Rules
**The Orange Is An Action Rule.** Orange appears only on primary actions, the current-page and current-tab mark, the focus ring on green fields, and the liked state. It is never a background for a section, never decoration, never text on white.

**The Green Field Rule.** Deep green is used as a whole field, edge to edge: the nav, the page-opening band, the footer, the phone slip bar. On a green field, text is white or Green Mist, secondary buttons turn white-outlined, and the focus ring switches to orange.

**The Sage Is Selection Rule.** Sage 200 means "chosen": the slip, a selected ingredient tile. Sage 100 means "waiting": hover washes, image wells and the fallback plate for a photo that failed to load.

## Typography

**Display Font:** Bricolage Grotesque (with Inter, system-ui), loaded at weights 600, 700 and 800
**Body Font:** Inter (with system-ui, -apple-system, Segoe UI), loaded at weights 400 to 700

**Character:** Bricolage's tight, slightly quirky grotesque at weight 800 gives headlines and counts a confident, magazine-cover voice; Inter keeps every control, list and paragraph plain and readable.

### Hierarchy
- **Display** (800, clamp(40px, 5.4vw, 64px), line-height 1, -0.025em): page titles ("What's in your kitchen tonight?", "Recipes"). Feature and dish titles use the same voice at clamp(32px, 3.6vw, 48px) to clamp(34px, 4vw, 52px); profile names at clamp(34px, 4.6vw, 56px).
- **Numeral** (800, 72px, line-height 0.95, -0.03em, tabular figures): the slip's live recipe count; 56px under 860px. Profile stats and the phone slip bar use the display face at 20px.
- **Headline** (800, 28px, line-height 1.08): section titles ("Best matches"), modal titles at 30px, the slip title at 26px, dish section titles at 24px.
- **Title** (600, 20px, line-height 1.15): recipe names on tiles, 17px on phones and in the similar-dishes row.
- **Lede** (400, 18px, max 60ch): the line under a page title.
- **Body** (400, 16px, line-height 1.5): running text. Long reading (method steps, measurements, post text) opens to line-height 1.6 to 1.65 and caps at 68ch.
- **Label** (600, 15px): buttons, tabs, ingredient names, nav links (500 at rest, 600 when current). Field labels 14px 600; chips 13px 600.
- **Caption** (500, 13px): timestamps, photo credits, footer credit.

### Named Rules
**The Two Voices Rule.** Bricolage names things (pages, sections, dishes, people) and counts things; Inter operates things. A button, field or tab is never set in the display face.

**The Count Is A Headline Rule.** A number the cook is waiting for (the slip count, profile stats) is set in the display face with tabular figures so it never shifts width as it changes.

## Layout

A centred page of max 1344px with a fluid gutter of clamp(16px, 3.4vw, 48px); pages open 40px below the 72px sticky nav and end with 96px of space before the footer. Recipes, Community and Profile open on a full-bleed green band (56px top, 52px bottom padding) whose inner content aligns to the same page width; Home opens directly on white with the picker.

Home's first screen is a two-column grid: the picker (fluid) and the 360px slip, 48px apart; the slip is sticky 24px below the nav. At 1024px the slip narrows to 300px; at 860px the columns stack, the slip becomes static and a floating green slip bar (12px from the screen edges) carries the count from the first screen. Community uses a fluid feed beside a 340px sticky sidebar, 56px apart, stacking at 980px. Dish details pair photo and summary (1.1fr / 1fr), then a 300px ingredients column beside the method, stacking at 860px.

Recipe grids auto-fill at a 220px minimum with 32px row and 24px column gaps, dropping to exactly two columns (24px by 14px) under 600px. Ingredient tiles auto-fill at 124px with 12px gaps, three columns under 600px. Sections are divided by 1.5px Sage 200 hairlines rather than boxes.

**The No-Jump Rule.** When the chosen ingredients change, matching recipes re-rank in place: each tile animates from its old position to its new one (520ms, the ease-out curve), and new tiles fade up 10px over 420ms. Layout never snaps.

## Elevation & Depth

Flat by default. Depth comes from tonal fields (green against white, sage panels inside white) and hairline rules, not from shadows. Shadows appear only on things that float above the page: the sticky nav, modals and menus, the phone slip bar, chips laid over photos, and the active media-tab toggle. Focus is drawn as a ring, never an outline.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 1px 2px rgba(20,53,1,0.06), 0 4px 14px rgba(20,53,1,0.06)`): the active segment of a toggle, the sticky close button on a long dish, profile avatars on white.
- **Float** (`box-shadow: 0 18px 44px -12px rgba(20,53,1,0.28)`): modals, the owner menu, the phone slip bar.
- **Nav edge** (`box-shadow: 0 1px 0 rgba(255,255,255,0.06), 0 6px 18px -10px rgba(0,0,0,0.5)`): the sticky green nav over scrolling content.
- **Focus ring** (`box-shadow: 0 0 0 3px #fff, 0 0 0 5px #143501`): every focusable element on white. On green fields: `0 0 0 2px #143501, 0 0 0 4px #ffa62f`.

### Named Rules
**The Float Only Rule.** A surface earns a shadow only if it sits above the page (sticky, overlaid or floating). Cards, tiles and panels at rest are flat.

## Shapes

Gently rounded throughout. Content containers use 12px (photos, fields, small cards, menus) or 18px (the slip, modals, panels, empty states, the feature card); 8px is for small inline pieces (nav and footer link hovers, form notes). Every control that you press or toggle is a full pill: buttons, chips, filter chips, comment fields, the phone slip bar, the media toggle. Avatars, ingredient photos, step numbers and the brand badge are circles. Borders are 1.5px throughout; dashed borders mark only things still to be filled (empty states, the slip's leg separators).

On phones, modals become bottom sheets with 18px top corners only.

**The One Frame Rule.** Every recipe photo sits in a 4:3 frame with 12px corners (18px on the dish page) on a Sage 100 well. On hover the photo inside scales to 1.035 over 600ms; the frame never moves.

**The Pill Is A Control Rule.** If it is pill-shaped, it does something. Containers and content are never pills.

## Components

### Buttons
Tactile, confident pills that press down 1px on click.
- **Shape:** full pill (999px), 44px tall, 52px for the large slip action, 34px for small follow and comment buttons.
- **Primary:** Stake Orange with Parlay Green text, 600 weight, 20px side padding; hover deepens to Hot Orange. One primary per view region.
- **Dark:** Parlay Green with white text; the "Try it with garlic" suggestion and other confident non-primary actions. On a green band it inverts to white with green text.
- **Secondary:** white with a Sage 300 1.5px border; the border turns Parlay Green on hover. On green it becomes transparent with a translucent white border.
- **Ghost:** no fill, 12px padding, Sage 100 wash on hover. Icon buttons are 40px circles with the same wash.
- **Disabled:** 50% opacity, no press.

### Chips
- **Style:** 28px Sage 100 pills with 13px 600 Parlay Green text. A full-match chip turns solid green with white text. Over a photo, a match chip is white with a small float shadow.
- **Filter chips (cuisines):** 40px white pills with a Sage 300 border and a small Herb count; selected turns solid green with a Lichen count. They scroll horizontally without a scrollbar.

### Cards / Containers
- **Recipe tile:** borderless; the 4:3 photo frame, then the dish name in the display face and one meta line. The dish is named once.
- **Panels:** Sage 50 or Sage 200 fills with 18px corners and 24px padding, flat.
- **Bordered cards:** contact and person cards use a 1.5px Sage 200 border with 12px corners and 14 to 20px padding.
- **Empty states:** 48px by 24px padding, 1.5px dashed Sage 300 border, 18px corners, centred Ink Soft text under a 22px heading, always with a way forward.
- **Skeletons:** Sage 100 to Sage 50 shimmer at the shape of the content they replace.

### Inputs / Fields
- **Style:** white, 1.5px Sage 300 border, 12px corners, 48px tall (52px for the ingredient search), 16px text; search fields carry a leading 20px icon in Herb.
- **Focus:** the border turns Parlay Green and the focus ring appears. Hover turns the border Herb.
- **Error:** a Danger Wash note with Danger text, 8px corners; neutral notes use Sage 100.

### Navigation
- **Style:** a 72px sticky Parlay Green bar; logo badge (44px circle, tilts -12deg on hover) and the Bricolage wordmark at left; Home, Recipes, Community at right in Green Mist 15px.
- **States:** hover brightens to white on a 7% white wash; the current page is white 600 weight with a 3px orange underline inset 14px; Sign in is an orange primary pill; a signed-in cook sees a 44px avatar ringed in Lichen.
- **Mobile:** under 720px the wordmark hides, the badge and avatar shrink to 40px and links tighten.
- **Tabs:** feed and profile tabs sit on a 1.5px Sage 200 rule; the active tab is Parlay Green with a 3px orange underline and a solid green count pill.

### Ingredient Tile
A bordered 124px square with a 56px round photo and the name set at the bottom. Hover warms it to Sage 50 with a Herb border; selected fills it Sage 200 with a Parlay Green border.

**The Corner Mark Rule.** Selection always shows in the same top-right corner: a 20px hollow circle (Sage 300) when off, a filled Parlay Green circle with a white check when on. Never move it, never signal selection by colour alone.

### The Parlay Slip (signature)
A docked 360px Sage 200 ticket with 18px corners and a perforated top edge (a repeating 6px half-circle cut every 24px). It holds a 26px "Your parlay" title with a ghost Clear, the chosen ingredients as legs separated by dashed green rules (each slides in from the left over 350ms with a remove button), the live count in 72px display numerals with its label and a partial-match line, and one large action: orange "See the N recipes" when something is picked, green "Try it with ..." when nothing is.

On phones the slip's total is also carried by the **slip bar**: a floating green pill 12px from the bottom and sides, with the count in display type and a compact orange action, present from the first screen.

**The Perforation Rule.** The perforated edge belongs to the slip alone. It is the one ticket detail; no other card is cut, torn or stamped.

### Modals
White, 18px corners, 32px padding, 560px wide (720px for the shared About / Contact / Privacy sheet, 760px for Add recipe, 1080px for a dish), on a 62% deep-green overlay with a 2px blur. They rise 12px and settle over 350ms. Under 600px they become full-width bottom sheets with 92vh max height.

### Icons
One authored line set on a 24px grid: round caps and joins, 1.75 stroke, `currentColor`, 20px by default. Filled only for hearts and stars that report a state (a liked post, a rating, a like count, the Recipe of the Day tag).

### Images
Recipe and ingredient photos that fail to load fall back to a sage "Photo unavailable" plate shown whole on a Sage 100 ground; avatars fall back to the default avatar; a broken photo on a community post is hidden so the text carries the post. Stand-in stock photos carry a visible credit (a caption on the dish page and a credits link in the footer).

## Do's and Don'ts

### Do:
- **Do** open Recipes, Community and Profile on the full-bleed green band, with white display titles and Green Mist ledes.
- **Do** put every recipe photo in the 4:3 frame with 12px corners on a Sage 100 well.
- **Do** use the pill (999px) for anything pressable and 12px or 18px corners for anything that holds content.
- **Do** keep orange to primary actions, the current-page and current-tab underline, the focus ring on green, and the liked state; set Parlay Green text on it.
- **Do** mark selection with the top-right corner mark plus a Sage 200 fill and a Parlay Green border.
- **Do** set counts in Bricolage with tabular figures, and animate re-ranks in place (520ms, cubic-bezier(0.16, 1, 0.3, 1)).
- **Do** divide sections with 1.5px Sage 200 hairlines instead of boxing them.
- **Do** draw new icons on the 24px grid at 1.75 stroke with round caps, in `currentColor`.
- **Do** give every empty, signed-out and failed state a heading, one plain sentence and a way forward.

### Don't:
- **Don't** fill surfaces with gradients; fields are flat green, white or sage. The skeleton shimmer is the only gradient fill.
- **Don't** use orange as a section background, a decorative accent, or text on white.
- **Don't** add shadows to cards, tiles or panels at rest; only floating things cast one.
- **Don't** reuse the slip's perforated edge or other ticket, chip or casino props on other components; the gamble lives in the slip and a few words of copy.
- **Don't** use emoji, icon fonts or a second icon library.
- **Don't** set buttons, fields or tabs in Bricolage Grotesque.
- **Don't** let a broken image show; route it through the sage fallback.
