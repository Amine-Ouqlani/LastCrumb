# The LastCrumb

*Cook smart. Waste zero. Feed each other.*

A free web app that helps students finish their leftovers and cook with what they have, in **French and English**. No account, no server, no tracking, works offline. It is one part of a student project against food waste; the other part, workshops and food drives, has not started yet.

- **Use it:** <https://amine-ouqlani.github.io/LastCrumb/>
- **The project:** goals, state, what to measure, how to take over: [`CAHIER_DES_CHARGES.md`](CAHIER_DES_CHARGES.md) (in French)
- **Act on campus:** the kit below

**Version 9, 27 December 2026:** 209 recipes, about 950 KB, 460 KB once compressed (140 KB of it for three photos). Version 8 had 190 recipes, about 710 KB, 280 KB once compressed.

## The kit (`kit/`)

One A4 page per language, black on white, made to be printed. All three are templates that nobody has used yet. The app links to them in « Plus / More », section « Le projet ».

| Sheet | What it is |
|---|---|
| [`kit/atelier.html`](https://amine-ouqlani.github.io/LastCrumb/kit/atelier.html) | A 60-minute cooking workshop for 8: timing, recipe, equipment, allergens, hygiene, a version without a hob. Place, date, team, insurance and agreement are blank lines to fill in |
| [`kit/questionnaire.html`](https://amine-ouqlani.github.io/LastCrumb/kit/questionnaire.html) | 6 anonymous questions to test the ideas behind the project |
| [`kit/panier.html`](https://amine-ouqlani.github.io/LastCrumb/kit/panier.html) | A card for food parcels: 5 recipes from dry and canned food (185, 186, 196, 207, 208), readable without a phone, with a QR code and the address. The team must cook the recipes before handing it out |

Add `#fr` or `#en` to the address to keep one language. The recipes and the hygiene rules are copied from the app: if they change in `data.js` or `recipes.js`, change the sheet too. The QR code is a drawing inside the page; it opens <https://amine-ouqlani.github.io/LastCrumb/>. If the address changes, the code must be made again.

## What the app does

| Tab | |
|---|---|
| **Ce soir / Today** | What to finish first. « J'ai cuisiné » starts a countdown: leftovers in the fridge within 2 hours |
| **Cuisiner / Cook** | Recipes from what you have, step by step, for 1 to 4, printed on one page; meal prep in boxes; shopping list; nutrition and allergens |
| **Frigo / Fridge** | Leftovers and opened products, with the time each one keeps; fridge map |
| **Bons plans / Deals** | €1 meal, Crous places, unsold food, food aid, discounts, produce in season |
| **Plus / More** | « Encore bon ? », washing guide, optional food diary, the project, backup file, sources |

## Run it

From this folder: `python -m http.server 8768`, then open <http://localhost:8768>. Opening `index.html` directly as a file does not work.

## Data and sources

- **Hygiene** (`data.js`): each rule (`R`) cites its source (`S`). Foods (`I`) only point to rules, so no length of time is invented per food. Sources marked `cited` could not be opened automatically: the app shows « à revérifier » next to them, and section 8 of the cahier lists them.
- **Left out on purpose:** how long raw products keep (the label decides), mould, foods to avoid when pregnant.
- **Nutrition** (`food.js`, `nutri.js`, `portion.js`): ANSES, Ciqual 2025; benchmarks from Manger Bouger. Portions, weights of a piece or a can and the contents of each dish are **our estimates**. Lemon, mustard, soy sauce and baking powder are not counted, and the page says so. No weight-loss advice, no BMI; the rules of caution are in section 6.4 of the cahier.
- **Prices:** estimates per portion (French supermarket, December 2026), from the unit prices at the top of `recipes.js`. They are not the total at the till.
- **Offers** (`deals.js`): conditions, source and day of checking. `sure: 0` shows « À vérifier »; after its `end` date an offer disappears.
- **Crous places** (`ru.json`): CNOUS open data, Licence Ouverte 2.0, copied on 26 December 2026. **Seasons:** ADEME, Impact CO2, same day. Distances are computed on the phone; the position is never sent.

## Files

| File | Role |
|---|---|
| `index.html`, `app.css`, `app.js` | page, style, navigation, « Encore bon ? », More |
| `today.js`, `cook.js`, `fridge.js`, `deals.js`, `week.js` | the pages |
| `prep.js`, `boxes.js` | meal prep: page, and calculation with the time limits |
| `data.js`, `recipes.js`, `food.js`, `ru.json` | hygiene rules, recipes, foods, places. **Recipes are known by their position: add at the end only** |
| `portion.js`, `nutrition.js`, `nutri.js`, `world.js` | portions and allergens, nutrition display, diary calculation, passport |
| `ui.js`, `art.js`, `dish.js` | texts and helpers, drawings |
| `sw.js`, `manifest.webmanifest`, `icon*`, `apercu.jpg` | offline, installation, sharing picture |
| `img/` | three photographs, see below |
| `kit/` | sheets to print |
| `fonts/` | Bagel Fat One and Figtree, SIL Open Font License |
| `relais/` | prototype for push reminders, not connected |

What the student enters stays in the browser's `localStorage`, under keys starting with `lc.`. Keep old data readable.

## Photographs

Every dish is a drawing. The only photographs show people or real things, in « Le projet » and in the food aid section, with their author and the words « Photo d'illustration » under them.

| File | Author, licence |
|---|---|
| `img/atelier.webp` | [Maarten van den Heuvel](https://unsplash.com/photos/EzH46XCDQRY), Unsplash License |
| `img/don.webp` | [Julia M Cameron](https://www.pexels.com/photo/a-close-up-shot-of-canned-goods-6994944/), Pexels License |
| `img/aides.webp` | [Julia M Cameron](https://www.pexels.com/photo/a-person-handing-over-a-box-with-food-6995221/), Pexels License |

## Before each release

1. Increase `VERSION` in `sw.js`, and add any new file to `FILES`.
2. Check the offers in `deals.js` and update `CHECKED`.
3. A workshop or food drive appears in the app once its date, place and sign-up link are in `EV` (`data.js`).
4. Print the sheets of `kit/`: one page per language.
