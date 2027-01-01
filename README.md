# The LastCrumb

*Cook smart. Waste zero. Feed each other.*

A free web app that helps students finish their leftovers and cook with what they have, in **French, English and Spanish**. No account, no server, no tracking, works offline. It is one part of a student project against food waste; the other part, workshops and food drives, has not started yet.

- **Use it:** <https://amine-ouqlani.github.io/LastCrumb/>
- **The project:** goals, state, what to measure, how to take over: [`CAHIER_DES_CHARGES.md`](CAHIER_DES_CHARGES.md) (in French)
- **Act on campus:** the kit below

**Version 11, January 2027:** allergen filter, budget, food-parcel recipes, shopping list by link, Spanish, tests in the repository. 1.4 MB, 600 KB once compressed (145 KB of it for three photos).

## The kit (`kit/`)

One A4 page per language, French and English, made to be printed. Nobody has used them yet. The app links to them in « Plus / More », section « Le projet ».

| Sheet | What it is |
|---|---|
| [`kit/atelier.html`](https://amine-ouqlani.github.io/LastCrumb/kit/atelier.html) | A 60-minute cooking workshop for 8: timing, recipe, equipment, allergens, hygiene, a version without a hob. Place, date, team, insurance and agreement are blank lines to fill in |
| [`kit/questionnaire.html`](https://amine-ouqlani.github.io/LastCrumb/kit/questionnaire.html) | 6 anonymous questions to test the ideas behind the project |
| [`kit/panier.html`](https://amine-ouqlani.github.io/LastCrumb/kit/panier.html) | A card for food parcels: 5 recipes from dry and canned food (185, 186, 196, 207, 208), readable without a phone, with a QR code and the address. The team must cook the recipes before handing it out |
| [`kit/affiche.html`](https://amine-ouqlani.github.io/LastCrumb/kit/affiche.html) | A poster for the app, with a QR code |
| [`kit/etiquettes.html`](https://amine-ouqlani.github.io/LastCrumb/kit/etiquettes.html) | Labels for boxes and a shared fridge |
| [`kit/regles.html`](https://amine-ouqlani.github.io/LastCrumb/kit/regles.html) | The hygiene rules in drawings, with their sources |

Add `#fr` or `#en` to the address to keep one language. The recipes and the hygiene rules are copied from the app: if they change in `data.js` or `recipes.js`, change the sheet too. The QR code is a drawing inside the page; it opens <https://amine-ouqlani.github.io/LastCrumb/>. If the address changes, the code must be made again.

## What the app does

| Tab | |
|---|---|
| **Ce soir / Today** | What to finish first. « Tout juste cuit » starts a countdown: leftovers in the fridge within 2 hours |
| **Cuisiner / Cook** | Recipes from what you have, step by step, for 1 to 4, printed on one page; meal prep in boxes; dinners within a budget; shopping list, sent by link, with real prices and shops by town; nutrition, allergens to avoid, swaps, first steps for beginners; recipes from a food parcel |
| **Frigo / Fridge** | Leftovers and opened products, with the time each one keeps; fridge map; the month in two numbers |
| **Bons plans / Deals** | €1 meal, Crous places, unsold food, food aid, discounts, produce in season |
| **Plus / More** | « Encore bon ? », washing guide, optional food diary, the project, backup file, what the app knows about you, sources |

## Run it

From this folder: `python -m http.server 8768`, then open <http://localhost:8768>. Opening `index.html` directly as a file does not work.

## Test it

`node tests/lancer.mjs` runs everything in about two minutes: calculations, then the pages in a hidden Edge or Chrome with an empty profile (`LC_BROWSER` chooses another one). `node tests/lancer.mjs calculs` takes a few seconds and needs no browser. Node 22 or later and Python 3.9 or later, nothing to install. GitHub runs the same suite at every push (`.github/workflows/tests.yml`).

## Languages

French and English sit side by side in the code, as `[English, French]`. Spanish is in `es.js`, by the English text: change an English sentence and its Spanish must be changed too, or the test `langues` fails. **Spanish has not been read again by a native speaker yet**, and the app says so. Sources and words printed on French packs stay in French.

## Data and sources

- **Hygiene** (`data.js`): each rule (`R`) cites its source (`S`). Foods (`I`) only point to rules, so no length of time is invented per food. For the 48 hours of rice and pasta, the
guide approved by ANSES says « 2 or 3 days » for a hot dish: the app keeps the shorter one. Section 8 of the cahier gives the details.
- **Allergens** (`portion.js`): what a recipe contains, or may contain depending on the brand. In doubt the filter leaves the recipe out. The app never says that a dish is safe.
- **Left out on purpose:** mould, and the full list of foods to avoid when pregnant (the app links to the official page).
- **Nutrition** (`food.js`, `nutri.js`, `portion.js`): ANSES, Ciqual 2025; benchmarks from Manger Bouger. Portions, weights of a piece or a can and the contents of each dish are **our estimates**. Lemon, mustard, soy sauce and baking powder are not counted, and the page says so. No weight-loss advice, no BMI; the rules of caution are in section 6.4 of the cahier.
- **Prices:** estimates per portion (French supermarket, December 2026), from the unit prices at the top of `recipes.js`. They are not the total at the till, and they are never mixed with the prices below.
- **Where to buy it** (`prix.json`, `villes/`): see the next section.
- **Offers** (`deals.js`): conditions, source and day of checking. `sure: 0` shows « À vérifier »; after its `end` date an offer disappears.
- **Crous places** (`ru.json`): CNOUS open data, Licence Ouverte 2.0, copied on 26 December 2026. **Seasons:** ADEME, Impact CO2, same day. Distances are computed on the phone; the position is never sent.

## Prices by town

Under the shopping list, the student chooses a town and sees the supermarkets inside its limits, how the chains compare, and what the list costs. Rules of this part:

- **A price is always one real reading** by a volunteer of [Open Prices](https://prices.openfoodfacts.org/) (Open Food Facts), with its product, town, day and a link to the reading. No reading, no price: the page says so.
- **The chains are compared on identical products only** (same bar code), with medians, for the whole of France. A brand sold by one chain only is not in that comparison. Aldi and Lidl have too few readings: they are listed with their shops and a link to their own offers, never ranked.
- **Two Auchan lines:** the same products cost about 12% more in « Auchan Supermarché » than in the large Auchan shops, so they are apart.
- **A reading is refused** when the words typed from its label or receipt contradict the product or its size (`denied` in `outils/prix.py`).
- **Promotions are left out**, because their end date is missing. So are readings older than six months, dropped again by the app on the day it is opened.
- **Two totals are always about the same foods.** « Seen in » another town is written as a guide, not as the price in the student's shop.
- **Loose fruit and vegetables** only have a range for France over three months, without a shop.
- Matching a product to a food is done by the rules at the top of `outils/prix.py`. After changing them, run it with `--list` and read the list: a wrong match is a wrong price.

| Command | Makes | When |
|---|---|---|
| `python outils/prix.py` | `prix.json`, 10 seconds | every Monday, by `.github/workflows/prix.yml`. `outils/garde.py` refuses a file that changed too much at once |
| `python outils/magasins.py` | `magasins.json`, 10 minutes, then `villes.json` and `villes/`, the files the app reads (`--split` makes only these) | once or twice a year |
| `python outils/liens.py` | the state of every link of the app | every Wednesday, by `.github/workflows/liens.yml` |

The first two refuse to write if the source looks broken. Python 3.9 or later, nothing to install. Licences: Open Prices and Open Food Facts, [ODbL](https://opendatacommons.org/licenses/odbl/1-0/); © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL; town limits (geo.api.gouv.fr) and missing streets (Base Adresse Nationale), Licence Ouverte 2.0. `prix.json`, `magasins.json` and `villes/` are therefore under the ODbL too.

## Files

| File | Role |
|---|---|
| `index.html`, `app.css`, `app.js` | page, style, navigation, « Encore bon ? », More |
| `today.js`, `cook.js`, `fridge.js`, `deals.js`, `week.js` | the pages |
| `prep.js`, `boxes.js` | meal prep: page, and calculation with the time limits |
| `data.js`, `recipes.js`, `food.js`, `ru.json` | hygiene rules, recipes, foods, places. **Recipes are known by their position: add at the end only** |
| `list.js`, `help.js` | shopping list, parcel and first cupboard; swaps and first steps |
| `where.js`, `prices.js` | « Where to buy it? »: page, and calculation |
| `es.js` | Spanish |
| `tests/` | the tests |
| `prix.json`, `magasins.json`, `villes.json`, `villes/`, `outils/` | real prices, shops, and the scripts that make them |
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

1. Run `node tests/lancer.mjs`. Increase `VERSION` in `sw.js`, and add any new file to `FILES`.
2. Check the offers in `deals.js` and update `CHECKED`. Run `python outils/prix.py`.
3. A workshop or food drive appears in the app once its date, place and sign-up link are in `EV` (`data.js`).
4. Print the sheets of `kit/`: one page per language.
